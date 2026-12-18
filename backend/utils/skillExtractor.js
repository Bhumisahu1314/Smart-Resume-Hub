const skillsList = [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Node.js",
    "Express.js",
    "MongoDB",
    "MySQL",
    "Python",
    "Java",
    "C",
    "C++",
    "PHP",
    "SQL",
    "Git",
    "GitHub",
    "Bootstrap",
    "Tailwind CSS",
    "REST API",
    "Communication",
    "Problem Solving",
    "Data Structures",
    "Machine Learning",
    "Artificial Intelligence"
];

function extractSkills(text) {
    const normalizedText = text.toLowerCase();

    return skillsList.filter(skill => {
        const escapedSkill = skill.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const regex = new RegExp(
            `\\b${escapedSkill}\\b`,
            "i"
        );

        return regex.test(normalizedText);
    });
}

module.exports = extractSkills;