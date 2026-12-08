"useClient";
import React, { useEffect, useMemo, useState } from "react";
import { PlanCardsType, PricingPlanComponentDataTypes } from "../type";
import { transformPlanCardData } from "../utils";
import { PlanCardFeatures } from "./PlanCardFeatures";
import { PlanCardButton } from "./PlanCardButtons";
import { PlanCardHeader } from "./PlanHeader";
import { useCancelSubscription } from "@/client/api/mutations/subscription";
import CancelSubscriptionModal from "../cancelPlanModal";
import { PricingPlanRow } from "@reachpilot-ai/db";
import { PlaneIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { useContactSalesModal } from "@/client/components/modals/contact-sales/hooks/useContactSalesModal";
import { useContactSalesStatus } from "@/client/hooks/useContactSalesStatus";
import { cn } from "@/client/utils/cn";

export const PricingCards: React.FC<PlanCardsType> = ({
  billingCycle,
  handleDowngrade,
  handleUpgrade,
  pricingPlans,
  currentPlanId,
  refetchSubscription,
  planPeriod,
}) => {
  const { data: subscription } = useQuery(subscriptionApi.current);

  const { mutateAsync: cancelSubscription } = useCancelSubscription();

  const { hasContacted, markAsContacted } = useContactSalesStatus();
  const contactSalesModal = useContactSalesModal({
    onSuccess: markAsContacted,
  });

  // Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const enterprisePlan = useMemo(() => {
    return {
      id: "enterprise",
      name: "Pay for Performance",
      mostPopular: false,
      description: "Pay Only for Results (+ infra)",
      features: [
        {
          id: 1,
          text: "AI SDR Platform — FREE",
          included: true,
          tooltip:
            "Complete AI-powered SDR platform with all features included at no extra cost.",
        },
        {
          id: 2,
          text: "Researches your ICP leads",
          included: true,
          tooltip:
            "AI automatically researches and identifies your ideal customer profile leads.",
        },
        {
          id: 3,
          text: "Creates and optimizes sequences",
          included: true,
          tooltip:
            "AI creates personalized outreach sequences and continuously optimizes them for better results.",
        },
        {
          id: 4,
          text: "Writes highly personalized emails",
          included: true,
          tooltip:
            "AI writes unique, highly personalized emails for each prospect based on their profile and behavior.",
        },
        {
          id: 5,
          text: "Sends automated follow-ups",
          included: true,
          tooltip:
            "Automated follow-up system that sends timely, relevant messages to maximize engagement.",
        },
        {
          id: 6,
          text: "Manages campaigns end-to-end",
          included: true,
          tooltip:
            "Complete campaign management from setup to execution and optimization.",
        },
        {
          id: 7,
          text: "Consulting & Setup — FREE",
          included: true,
          tooltip:
            "Free consulting and setup services to get your campaigns running optimally.",
        },
        {
          id: 8,
          text: "Dedicated Slack channel — FREE",
          included: true,
          tooltip:
            "Direct access to our team through a dedicated Slack channel for instant support.",
        },
        {
          id: 9,
          text: "Unlimited LinkedIn Accounts — FREE",
          included: true,
          tooltip:
            "Unlimited LinkedIn accounts included (others charge $99+/month per seat).",
        },
      ],
      icon: PlaneIcon,
      cta: "Contact Sales",
      ctaAction: "contact",
      accentColor: "purple",
      planLevel: pricingPlans?.length ?? 0,
    } as PricingPlanComponentDataTypes;
  }, [pricingPlans?.length]);

  const [cancelPlanLoading, setCancelPlanLoading] = useState(false);

  // Find the free tier plan
  const freeTierPlan = useMemo(() => {
    return pricingPlans?.find(
      (plan) => plan.monthly_price === 0 && plan.annual_price === 0,
    );
  }, [pricingPlans]);
  const [isCancelModel, setIsCancelModel] = useState({
    open: false,
    plan: "",
  });
  const [planList, setPlanList] = useState<
    PricingPlanComponentDataTypes[] | []
  >([]);

  useEffect(() => {
    if (!pricingPlans || pricingPlans.length == 0) {
      return;
    }
    const currentPlanIndex = pricingPlans.findIndex(
      (data) => data.id === currentPlanId,
    );
    const plans = pricingPlans.map((data, index) => {
      return transformPlanCardData(
        data,
        index,
        billingCycle,
        currentPlanIndex,
        subscription?.status,
      );
    });

    const isCurrentPlanEnterprise =
      subscription?.pricing_plan?.is_enterprise_plan ?? false;

    const filteredPlans = plans.filter((plan) => {
      if (isCurrentPlanEnterprise) {
        return true;
      }
      const planData = pricingPlans.find((p) => p.id === plan.id);
      return !planData?.is_enterprise_plan;
    });

    // Sort the plans by plan_level
    const sortedPlans = filteredPlans.sort((a, b) => a.planLevel - b.planLevel);

    if (!isCurrentPlanEnterprise) {
      setPlanList([...sortedPlans, enterprisePlan]);
    } else {
      setPlanList(sortedPlans);
    }
  }, [pricingPlans, currentPlanId, billingCycle, enterprisePlan, subscription]);

  const handleContactSales = () => {
    contactSalesModal.open();
  };

  const handleCancelPlan = async () => {
    try {
      setCancelPlanLoading(true);
      await cancelSubscription();
      setCancelPlanLoading(false);
      setIsCancelModel({
        open: false,
        plan: "",
      });

      await refetchSubscription();
    } finally {
      setCancelPlanLoading(false);
    }
  };

  const handleCancelPlanConfirmation = (planId: string) => {
    setIsCancelModel({
      open: true,
      plan: planId,
    });
  };

  const handleCancelModelClose = () => {
    setIsCancelModel({
      open: false,
      plan: "",
    });
  };

  // Carousel configuration
  const PLANS_PER_VIEW = planList?.length === 3 ? 3 : 4;
  const totalSlides = Math.ceil((planList?.length || 0) / PLANS_PER_VIEW);
  const showArrows = (planList?.length || 0) > PLANS_PER_VIEW;

  // Button disabled states
  const isPreviousDisabled =
    !showArrows || currentSlide === 0 || isTransitioning;
  const isNextDisabled =
    !showArrows || currentSlide === totalSlides - 1 || isTransitioning;

  // Navigation functions
  const goToPreviousSlide = () => {
    if (isPreviousDisabled) {
      return;
    }
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const goToNextSlide = () => {
    if (isNextDisabled) {
      return;
    }
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
    setTimeout(() => setIsTransitioning(false), 500);
  };

  if (!planList || planList.length <= 0) {
    return <></>;
  }

  return (
    <div className="relative">
      {/* Background Gradient */}
      <div className="absolute inset-0 rounded-2xl" />
      {/* Navigation Arrows */}
      {showArrows && (
        <>
          <button
            onClick={goToPreviousSlide}
            disabled={isPreviousDisabled}
            className="group absolute left-0 top-1/2 z-20 flex h-8 w-8 -translate-x-3 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-600/30 bg-zinc-800/80 shadow-lg transition-all duration-200 hover:scale-105 hover:bg-zinc-700/80 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
            aria-label="Previous plans">
            <ChevronLeft className="h-4 w-4 text-white transition-colors duration-200 group-hover:text-blue-400" />
          </button>

          <button
            onClick={goToNextSlide}
            disabled={isNextDisabled}
            className="group absolute right-0 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 translate-x-3 items-center justify-center rounded-full border border-zinc-600/30 bg-zinc-800/80 shadow-lg transition-all duration-200 hover:scale-105 hover:bg-zinc-700/80 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
            aria-label="Next plans">
            <ChevronRight className="h-4 w-4 text-white transition-colors duration-200 group-hover:text-blue-400" />
          </button>
        </>
      )}

      {/* Plans Container */}
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex gap-6 transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(-${currentSlide * (100 / totalSlides)}%)`,
            width: `${totalSlides * 100}%`,
          }}>
          {Array.from({ length: totalSlides }, (_, slideIndex) => {
            const startIndex = slideIndex * PLANS_PER_VIEW;
            const endIndex = startIndex + PLANS_PER_VIEW;
            let slidePlans = planList?.slice(startIndex, endIndex) || [];

            // If we don't have enough plans to fill the view, pad with previous plans
            if (
              slidePlans.length < PLANS_PER_VIEW &&
              planList &&
              planList.length > PLANS_PER_VIEW
            ) {
              const needed = PLANS_PER_VIEW - slidePlans.length;
              const previousPlans = planList.slice(
                Math.max(0, startIndex - needed),
                startIndex,
              );
              slidePlans = [...previousPlans, ...slidePlans].slice(
                -PLANS_PER_VIEW,
              );
            }

            // Ensure we always have exactly 4 plans by padding with empty divs if needed
            while (slidePlans.length < PLANS_PER_VIEW) {
              slidePlans.push(null as unknown as PricingPlanComponentDataTypes);
            }

            return (
              <div
                key={slideIndex}
                className={cn("flex gap-6", {
                  "gap-10": planList?.length < 4,
                })}
                style={{ width: `${100 / totalSlides}%` }}>
                {slidePlans.map((plan, planIndex) =>
                  plan ? (
                    <div
                      key={plan.id}
                      className={`pricing-card plan-${plan.id} relative flex flex-1 transform flex-col justify-between transition-all duration-300`}>
                      {plan.mostPopular && (
                        <div className="recommended-badge">Most Popular</div>
                      )}

                      {plan.ctaAction === null && (
                        <div className="current-plan-badge">Current plan</div>
                      )}
                      <div className="h-full w-full">
                        <PlanCardHeader
                          name={plan.name}
                          price={plan.price}
                          billingCycle={billingCycle}
                          description={plan.description}
                          Icon={plan.icon}
                          savePercent={plan.discount}
                          accentColor={plan.accentColor}
                        />
                        <PlanCardFeatures features={plan.features} />
                      </div>
                      <PlanCardButton
                        ctaAction={plan.ctaAction}
                        cta={plan.cta}
                        planId={plan.id}
                        handleDowngrade={handleDowngrade}
                        handleUpgrade={handleUpgrade}
                        handleContactSales={handleContactSales}
                        handleCancelPlanConfirmation={
                          handleCancelPlanConfirmation
                        }
                        isFreePlan={plan?.name?.toLowerCase()?.includes("free")}
                        isEnterprisePlan={
                          pricingPlans.find((p) => p?.id === plan?.id)
                            ?.is_enterprise_plan ?? false
                        }
                        planPeriod={planPeriod}
                        billingCycle={billingCycle}
                        hasContactedSales={hasContacted}
                      />
                    </div>
                  ) : (
                    <div
                      key={`empty-${slideIndex}-${planIndex}`}
                      className="flex-1"
                    />
                  ),
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Slide Indicators */}
      {showArrows && totalSlides > 1 && (
        <div className="mt-6 flex justify-center space-x-2">
          {Array.from({ length: totalSlides }, (_, index) => (
            <button
              key={index}
              onClick={() => {
                if (isTransitioning || index === currentSlide) {
                  return;
                }
                setIsTransitioning(true);
                setCurrentSlide(index);
                setTimeout(() => setIsTransitioning(false), 500);
              }}
              className={`h-2 w-2 rounded-full transition-all duration-200 ${
                index === currentSlide
                  ? "scale-125 bg-blue-500 shadow-sm shadow-blue-500/30"
                  : "bg-zinc-600 hover:scale-110 hover:bg-zinc-500"
              }`}
              aria-label={`Go to slide ${index + 1}`}></button>
          ))}
        </div>
      )}

      {isCancelModel.open && pricingPlans && isCancelModel.plan ? (
        <CancelSubscriptionModal
          isOpen={isCancelModel.open}
          onClose={handleCancelModelClose}
          onConfirm={handleCancelPlan}
          plan={
            pricingPlans.find(
              (data) => data.id === isCancelModel.plan,
            ) as PricingPlanRow
          }
          cancelPlanLoading={!!cancelPlanLoading}
          activeSubscription={subscription}
          freeTierPlan={freeTierPlan}
        />
      ) : null}
    </div>
  );
};
