
// 1. Project class
// 프로젝트의 정보와 유효성을 관리합니다.
class Project {
    constructor(title, category, description, tags) {
        if (!title || !description) {
            throw new Error("Title and description are required.");
        }

        this.title = title;
        this.category = category;
        this.description = description;
        this.tags = tags;
    }
}

// 2. ProjectManager class
// 프로젝트 목록을 저장하고 검색 및 추가를 담당합니다.
class ProjectManager {
    #projects = [];

    constructor() {
        this.#projects.push(
            new Project(
                "TPCH Database Project",
                "DATABASE",
                "A database project using PostgreSQL and SQL.",
                ["PostgreSQL", "SQL"]
            )
        );

        this.#projects.push(
            new Project(
                "University Course Explorer",
                "WEB",
                "A website for exploring university courses.",
                ["JavaScript", "DataTables"]
            )
        );

        this.#projects.push(
            new Project(
                "C++ Programming",
                "PROGRAMMING",
                "Programming exercises using C++ and OOP.",
                ["C++", "OOP"]
            )
        );
    }

    getAll() {
        return [...this.#projects];
    }

    addProject(project) {
        const exists = this.#projects.some(
            item => item.title.toLowerCase() === project.title.toLowerCase()
        );

        if (exists) {
            throw new Error("This project already exists.");
        }

        this.#projects.push(project);
    }

    search(keyword, category) {
        return this.#projects.filter(project => {
            const matchesKeyword =
                project.title.toLowerCase().includes(keyword.toLowerCase()) ||
                project.description.toLowerCase().includes(keyword.toLowerCase());

            const matchesCategory =
                category === "ALL" || project.category === category;

            return matchesKeyword && matchesCategory;
        });
    }
}

// 3. ProjectRenderer class
// 프로젝트 정보를 HTML 화면에 표시합니다.
class ProjectRenderer {
    constructor(container) {
        this.container = container;
    }

    render(projects) {
        this.container.innerHTML = "";

        if (projects.length === 0) {
            this.container.textContent = "No projects found.";
            return;
        }

        projects.forEach(project => {
            const card = document.createElement("article");
            card.className = "project-card";

            const category = document.createElement("p");
            category.className = "project-category";
            category.textContent = project.category;

            const title = document.createElement("h3");
            title.textContent = project.title;

            const description = document.createElement("p");
            description.textContent = project.description;

            const tags = document.createElement("div");
            tags.className = "project-tags";

            project.tags.forEach(tag => {
                const span = document.createElement("span");
                span.textContent = tag;
                tags.appendChild(span);
            });

            card.append(category, title, description, tags);
            this.container.appendChild(card);
        }
    }
}

// 4. PortfolioApp class
// 사용자 입력과 각 객체의 협력을 관리합니다.
class PortfolioApp {
    constructor() {
        this.manager = new ProjectManager();

        this.container = document.getElementById("projectList");
        this.renderer = new ProjectRenderer(this.container);

        this.searchInput = document.getElementById("searchInput");
        this.categoryFilter = document.getElementById("categoryFilter");
        this.projectCount = document.getElementById("projectCount");

        this.form = document.getElementById("projectForm");
        this.formMessage = document.getElementById("formMessage");

        this.init();
    }

    init() {
        this.renderProjects();

        this.searchInput.addEventListener("input", () => {
            this.renderProjects();
        });

        this.categoryFilter.addEventListener("change", () => {
            this.renderProjects();
        });

        document.getElementById("resetButton").addEventListener("click", () => {
            this.searchInput.value = "";
            this.categoryFilter.value = "ALL";
            this.renderProjects();
        });

        this.form.addEventListener("submit", event => {
            event.preventDefault();
            this.addProject();
        });
    }

    renderProjects() {
        const keyword = this.searchInput.value;
        const category = this.categoryFilter.value;

        const projects = this.manager.search(keyword, category);

        this.renderer.render(projects);
        this.projectCount.textContent =
            "Matching projects: " + projects.length;
    }

    addProject() {
        try {
            const title = document.getElementById("projectTitle").value.trim();
            const category = document.getElementById("projectCategory").value;
            const description = document.getElementById("projectDescription").value.trim();

            const tagText = document.getElementById("projectTags").value;
            const tags = tagText
                .split(",")
                .map(tag => tag.trim())
                .filter(tag => tag !== "");

            if (!category) {
                throw new Error("Please select a category.");
            }

            const project = new Project(
                title,
                category,
                description,
                tags
            );

            this.manager.addProject(project);

            this.form.reset();
            this.formMessage.textContent = "Project added successfully!";

            this.renderProjects();

        } catch (error) {
            this.formMessage.textContent = error.message;
        }
    }
}

// Start the application after the HTML has loaded.
document.addEventListener("DOMContentLoaded", () => {
    new PortfolioApp();
});
