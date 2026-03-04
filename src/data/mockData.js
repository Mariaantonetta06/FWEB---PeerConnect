export const peers = [
  {
    id: "sarah",
    name: "Sarah Tan",
    year: "Year 2",
    module: "CIT2C20",
    course: "Full Stack Web Development",
    topic: "React Hooks",
    skills: ["React", "Node.js"],
    rating: 4.8,
    availability: {
      Monday: ["2:00 PM", "4:00 PM", "6:00 PM"],
      Tuesday: ["10:00 AM", "3:00 PM", "5:00 PM"],
    },
  },
  {
    id: "marcus",
    name: "Marcus Lim",
    year: "Year 3",
    module: "CIT2C20",
    course: "Full Stack Web Development",
    topic: "React Router",
    skills: ["React", "APIs"],
    rating: 4.9,
    availability: {
      Monday: ["2:00 PM", "4:00 PM"],
      Thursday: ["11:00 AM", "3:00 PM"],
    },
  },
];

export const modules = ["CIT2C20"];
export const topicsByModule = {
  CIT2C20: ["React Hooks", "React Router", "APIs", "Node.js"],
};
