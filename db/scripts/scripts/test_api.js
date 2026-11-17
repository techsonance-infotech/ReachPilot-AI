import fetch from "node-fetch";

async function testCrmApi() {
    const baseUrl = "http://localhost:3000";

    console.log("🧪 Testing CRM API endpoints...\n");

    // Test accounts endpoint
    try {
        console.log("Testing /api/crm/accounts...");
        const accountsResponse = await fetch(
            `${baseUrl}/api/crm/accounts?page=1&pageSize=20`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    // Note: This won't have proper auth headers, but we can see what error we get
                },
            },
        );

        console.log("Status:", accountsResponse.status);
        console.log("Status Text:", accountsResponse.statusText);

        const accountsText = await accountsResponse.text();
        console.log("Response:", accountsText.substring(0, 500));
        console.log("---\n");
    } catch (error) {
        console.error("Error testing accounts API:", error.message);
        console.log("---\n");
    }

    // Test leads endpoint
    try {
        console.log("Testing /api/crm/leads...");
        const leadsResponse = await fetch(
            `${baseUrl}/api/crm/leads?page=1&pageSize=20`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            },
        );

        console.log("Status:", leadsResponse.status);
        console.log("Status Text:", leadsResponse.statusText);

        const leadsText = await leadsResponse.text();
        console.log("Response:", leadsText.substring(0, 500));
        console.log("---\n");
    } catch (error) {
        console.error("Error testing leads API:", error.message);
        console.log("---\n");
    }
}

testCrmApi().catch(console.error);
