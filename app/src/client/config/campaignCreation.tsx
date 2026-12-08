import { campaignType } from "@reachpilot-ai/db";
import { CalendarIcon, FileText, Globe } from "lucide-react";

export const formContent = {
  [campaignType.Values.Event]: {
    title: "Your event registration URL",
    icon: CalendarIcon,
    url: {
      label: "",
      placeholder: "https://yourevent.com/register",
      helperText:
        "Provide the URL where people can register for your event. This should include details about speakers, time, topic, and other event information.",
    },
    overview: {
      label: "",
      placeholder:
        "Please provide details about your event including the title, date, time, speakers, topic, format (webinar/in-person), and any other relevant information to help us create a personalized promotion campaign...",
      helperText: "",
    },
    toggle: {
      urlEntry: (
        <>
          <Globe />
          Enter event URL instead
        </>
      ),
      manualEntry: (
        <>
          <FileText />
          Enter event information manually
        </>
      ),
    },
    submit: "Generate event campaign",
  },
};
