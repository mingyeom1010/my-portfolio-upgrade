
// 1. Project Class
// 개별 프로젝트의 정보와 규칙을 관리합니다.
class Project {
    constructor(title, category, description, tags) {
        if (!title.trim() || !description.trim()) {
            throw new Error("Title and description are required.");
        }

        const categories = ["DATABASE", "WEB", "PROGRAMMING"];

        if (!categories.includes(category)) {
            throw new Error("Invalid project category.");
        }

        this.title = title.trim();
        this.category = category;
        this.description = description.trim();
        this.tags = tags;
    }
}

// 2. ProjectManager Class
// 전체 프로젝트 목록과 검색 기능을 관리합니다.
class ProjectManager {
    #projects;

    constructor() {
        this.#projects = [
            new Project(
                "TPCH Database Project",
                "DATABASE",
                "A database project using PostgreSQL and SQL.",
                ["PostgreSQL", "SQL"]
            ),
            new Project(
                "University Course Explorer",
                "WEB",
                "A web project using JavaScript and DataTables.",
                ["JavaScript", "DataTables"]
            ),
            new Project(
                "C++ Programming",
                "PROGRAMMING",
                "A programming project using C++ and OOP.",
                ["C++", "OOP"]
            )
        ];
    }

    // 프로젝트 추가
    addProject(project) {
        const duplicated = this.#projects.some(
            item => item.title.toLowerCase() === project.title.toLowerCase()
        );

        if (duplicated) {
            throw new Error("This project already exists.");
        }

        this.#projects.push(project);
    }

    // 검색 및 카테고리 필터
    search(keyword, category) {
        return this.#projects.filter(project => {
            const text = (
                project.title + " " +
                project.description + " " +
                project.tags.join(" ")
            ).toLowerCase();

            const matchesKeyword = text.includes(keyword.toLowerCase());
            const matchesCategory =
                category === "ALL" || project.category === category;

            return matchesKeyword && matchesCategory;
        });
    }

    // 전체 프로젝트 반환
    getAll() {
        return [...this.#projects];
    }
}

// 3. ProjectRenderer Class
// 프로젝트 데이터를 HTML 카드로 표시합니다.
class ProjectRenderer {
    constructor(container) {
        this.container = container;
    }

    render(projects) {
        this.container.innerHTML = "";

        if (projects.length === 0) {
            this.container.innerHTML =
                "<p>No projects found.</p>";
            return;
        }

        projects.forEach(project => {
            const card = document.createElement("article");
            card.className = "project-card";

            const title = document.createElement("h3");
            title.textContent = project.title;

            const category = document.createElement("p");
            category.textContent = project.category;

            const description = document.createElement("p");
            description.textContent = project.description;

            const tags = document.createElement("p");
            tags.textContent = project.tags.join(" · ");

            card.append(title, category, description, tags);
            this.container.appendChild(card);
        });
    }
}

// 4. PortfolioApp Class
// 사용자 입력을 받고 다른 객체들과 협력합니다.
class PortfolioApp {
    constructor() {
        this.manager = new ProjectManager();

        this.renderer = new ProjectRenderer(
            document.getElementById("projectList")
        );

        this.searchInput = document.getElementById("searchInput");
        this.categoryFilter = document.getElementById("categoryFilter");
        this.projectForm = document.getElementById("projectForm");
        this.projectCount = document.getElementById("projectCount");
        this.message = document.getElementById("message");

        this.bindEvents();
        this.updateProjects();
    }

    // 이벤트 연결
    bindEvents() {
        this.searchInput.addEventListener("input", () => {
            this.updateProjects();
        });

        this.categoryFilter.addEventListener("change", () => {
            this.updateProjects();
        });

        document.getElementById("resetButton")
            .addEventListener("click", () => {
                this.searchInput.value = "";
                this.categoryFilter.value = "ALL";
                this.updateProjects();
                this.message.textContent = "Filters have been reset.";
            });

        this.projectForm.addEventListener("submit", event => {
            event.preventDefault();
            this.addProject();
        });
    }

    // 검색 결과를 화면에 업데이트
    updateProjects() {
        const keyword = this.searchInput.value;
        const category = this.categoryFilter.value;

        const results = this.manager.search(keyword, category);

        this.renderer.render(results);
        this.projectCount.textContent =
            "Showing " + results.length + " of " +
            this.manager.getAll().length + " projects";
    }

    // 새 프로젝트 등록
    addProject() {
        try {
            const title = document.getElementById("projectTitle").value;
            const category = document.getElementById("projectCategory").value;
            const description =
                document.getElementById("projectDescription").value;

            const tagText = document.getElementById("projectTags").value;

            const tags = tagText.split(",")
                .map(tag => tag.trim())
                .filter(tag => tag !== "");

            const project = new Project(
                title,
                category,
                description,
                tags
            );

            this.manager.addProject(project);

            this.projectForm.reset();
            this.searchInput.value = "";
            this.categoryFilter.value = "ALL";

            this.updateProjects();
            this.message.textContent = "Project added successfully!";

        } catch (error) {
            this.message.textContent = error.message;
        }
    }
}

// 페이지가 준비되면 프로그램 실행
document.addEventListener("DOMContentLoaded", () => {
    new PortfolioApp();
});
