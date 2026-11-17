// Utility functions for persona styling that were moved from deleted buyer persona components

export const getPersonaColor = (index: number) => {
  const colors = [
    {
      header: "bg-blue-500",
      border: "border-blue-500/30",
      text: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      header: "bg-purple-500",
      border: "border-purple-500/30",
      text: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      header: "bg-green-500",
      border: "border-green-500/30",
      text: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      header: "bg-amber-500",
      border: "border-amber-500/30",
      text: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      header: "bg-rose-500",
      border: "border-rose-500/30",
      text: "text-rose-500",
      bg: "bg-rose-500/10",
    },
  ];

  return colors[index % colors.length];
};

export const getPersonaGradient = (index: number) => {
  const gradients = [
    "from-blue-500 to-blue-700",
    "from-purple-500 to-purple-700",
    "from-green-500 to-green-700",
    "from-amber-500 to-amber-700",
    "from-rose-500 to-rose-700",
  ];

  return gradients[index % gradients.length];
};
