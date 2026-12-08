import config from "@/config";
import {
    ENTERPRISE_DOMAIN_BLOCKLIST,
    PRODUCT_HUNT_ICP_TOPICS,
} from "../lib/constants";
import { extractApexDomain } from "../lib/domain";
import { fetchJson } from "../lib/http";
import type { CollectOptions, RawItem } from "./types";

interface ProductHuntMaker {
    name: string;
    username: string;
    websiteUrl?: string | null;
    twitterUsername?: string | null;
}

interface ProductHuntPostNode {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    description?: string | null;
    url: string;
    website?: string | null;
    votesCount: number;
    createdAt: string;
    topics?: {
        edges?: Array<{ node?: { name?: string | null } | null }>;
    };
    makers?: ProductHuntMaker[];
}

interface ProductHuntGraphQLResponse {
    data?: {
        posts?: {
            pageInfo?: { hasNextPage: boolean; endCursor?: string | null };
            edges?: Array<{ node?: ProductHuntPostNode | null }>;
        };
    };
    errors?: Array<{ message: string }>;
}

const POSTS_QUERY = `
query LeadScraperPosts($postedAfter: DateTime!, $after: String, $first: Int!) {
  posts(order: VOTES, postedAfter: $postedAfter, after: $after, first: $first) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
        slug
        name
        tagline
        description
        url
        website
        votesCount
        createdAt
        topics(first: 10) {
          edges {
            node {
              name
            }
          }
        }
        makers {
          name
          username
          websiteUrl
          twitterUsername
        }
      }
    }
  }
}
`;

export function normalizeProductHuntPosts(
    posts: ProductHuntPostNode[],
    maxItems = 100,
): RawItem[] {
    const items: RawItem[] = [];

    for (const post of posts) {
        if (items.length >= maxItems) {break;}

        const topics =
            post.topics?.edges
                ?.map((e) => e.node?.name?.trim())
                .filter((name): name is string => Boolean(name)) ?? [];

        const matchesTopic =
            topics.length === 0 ||
            topics.some((topic) =>
                PRODUCT_HUNT_ICP_TOPICS.has(topic.toLowerCase()),
            );

        if (!matchesTopic) {continue;}

        const makers = post.makers ?? [];
        if (makers.length > 10) {continue;}

        const websiteDomain = post.website
            ? extractApexDomain(post.website)
            : null;
        if (websiteDomain && ENTERPRISE_DOMAIN_BLOCKLIST.has(websiteDomain)) {
            continue;
        }

        const makerText =
            makers.length > 0
                ? `Makers: ${makers.map((m) => m.name || m.username).join(", ")}`
                : "";

        const textParts = [
            post.tagline,
            post.description || "",
            post.website ? `Website: ${post.website}` : "",
            topics.length ? `Topics: ${topics.join(", ")}` : "",
            makerText,
        ].filter(Boolean);

        items.push({
            source: "product_hunt",
            source_url: post.url,
            external_id: `ph_${post.id}`,
            title: `${post.name} - ${post.tagline}`,
            text: textParts.join("\n"),
            posted_at: new Date(post.createdAt).toISOString(),
            meta: {
                makers,
                maker_count: makers.length,
                launch_date: post.createdAt,
                votes_count: post.votesCount,
                topics,
                website: post.website || null,
            },
        });
    }

    return items;
}

export async function collectProductHunt(
    options: CollectOptions = {},
): Promise<RawItem[]> {
    const token = config.scraper.productHuntToken;
    if (!token) {
        throw new Error("PRODUCT_HUNT_TOKEN is not configured");
    }

    const windowDays = options.windowDays ?? 2;
    const maxItems = options.maxItems ?? config.scraper.maxRawPerRun;
    const postedAfter = new Date(
        Date.now() - windowDays * 24 * 60 * 60 * 1000,
    ).toISOString();

    const collectedNodes: ProductHuntPostNode[] = [];
    let after: string | null = null;
    const maxPages = Math.max(1, Math.ceil(maxItems / 20));

    for (let page = 0; page < maxPages; page++) {
        const res: ProductHuntGraphQLResponse =
            await fetchJson<ProductHuntGraphQLResponse>(
                "https://api.producthunt.com/v2/api/graphql",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    data: {
                        query: POSTS_QUERY,
                        variables: {
                            postedAfter,
                            after,
                            first: 20,
                        },
                    },
                },
            );

        if (res.errors && res.errors.length > 0) {
            throw new Error(
                `Product Hunt GraphQL error: ${res.errors.map((e: { message: string }) => e.message).join("; ")}`,
            );
        }

        const edges = res.data?.posts?.edges ?? [];
        for (const edge of edges) {
            if (edge.node) {
                collectedNodes.push(edge.node);
            }
        }

        const pageInfo:
            | { hasNextPage: boolean; endCursor?: string | null }
            | undefined = res.data?.posts?.pageInfo;
        if (!pageInfo?.hasNextPage || !pageInfo.endCursor) {
            break;
        }
        after = pageInfo.endCursor;
    }

    return normalizeProductHuntPosts(collectedNodes, maxItems);
}
