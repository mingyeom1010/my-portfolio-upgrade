
// 1. Project Class
// 프로젝트 하나의 정보를 관리
class Project {
    constructor(title, category, description, tags) {
        this.title = title.trim();
        this.category = category.trim().toUpperCase();
        this.description = description.trim();
        this.tags = tags;

        if (!this.title || !this.description) {
            throw new Error("제목과 설명을 입력해 주세요.");
        }
    }

    getCategoryLabel() {
        return this.category.replaceAll("_", " ");
    }
}


// 2. ProjectManager Class
// 프로젝트 목록, 검색, 필터 관리
class ProjectManager {
    #projects;

    constructor(projects = []) {
        this.#projects = [];
        projects.forEach(project => this.addProject(project));
    }

    addProject(project) {
        this.#projects.push(
            project instanceof Project
                ? project
                : new Project(
                    project.title,
                    project.category,
                    project.description,
                    project.tags
                )
        );
    }

    getAll() {
        return [...this.#projects];
    }

    search(keyword = "", category = "ALL") {
        const word = keyword.trim().toLowerCase();

        return this.#projects.filter(project => {
            const text = [
                project.title,
                project.category,
                project.description,
                ...project.tags
            ].join(" ").toLowerCase();

            return text.includes(word) &&
                (category === "ALL" || project.category === category);
        });
    }
}


// 3. ProjectRenderer Class
// 프로젝트를 HTML 화면에 출력
class ProjectRenderer {
    constructor(container) {
        this.container = container;
    }

    escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    render(projects) {
        if (!this.container) return;

        if (projects.length === 0) {
            this.container.innerHTML =
                '<p class="project-empty">검색 결과가 없습니다.</p>';
            return;
        }

        this.container.innerHTML = projects.map((project, index) => `
            <article class="project-card">
                <span class="project-category">
                    ${String(index + 1).padStart(2, "0")} /
                    ${this.escapeHTML(project.getCategoryLabel())}
                </span>

                <h3>${this.escapeHTML(project.title)}</h3>

                <p>${this.escapeHTML(project.description)}</p>

                <div class="project-tags">
                    ${project.tags.map(tag =>
                        `<span>${this.escapeHTML(tag)}</span>`
                    ).join("")}
                </div>
            </article>
        `).join("");
    }
}


// 4. PortfolioApp Class
// 전체 프로그램과 사용자 입력 연결
class PortfolioApp {
    constructor() {
        this.container = document.querySelector(".projects-grid");

        if (!this.container) return;

        // 기존 HTML에 있는 프로젝트 정보를 가져옴
        const initialProjects = this.readExistingProjects();

        this.manager = new ProjectManager(initialProjects);
        this.renderer = new ProjectRenderer(this.container);

        this.createControls();
        this.bindEvents();
        this.updateProjects();
        this.setupNavigation();
        this.setupScrollAnimation();
    }

    // 기존 프로젝트 HTML을 Project 객체로 변환
    readExistingProjects() {
        const cards = [
            ...this.container.querySelectorAll(".project-card")
        ];

        return cards.map(card => {
            const title =
                card.querySelector("h3")?.textContent.trim() || "";

            const categoryText =
                card.querySelector(".project-category")?.textContent || "OTHER";

            const category = categoryText
                .split("/")
                .pop()
                .trim()
                .replace(/\s+/g, "_");

            const description =
                card.querySelector("p")?.textContent.trim() || "";

            const tags = [
                ...card.querySelectorAll(".project-tags span")
            ].map(tag => tag.textContent.trim());

            try {
                return new Project(title, category, description, tags);
            } catch (error) {
                console.warn(error);
                return null;
            }
        }).filter(project => project !== null);
    }

    // 검색창과 프로젝트 추가 폼 생성
    createControls() {
        let controls = document.querySelector(".project-controls");

        if (!controls) {
            controls = document.createElement("div");
            controls.className = "project-controls";
            this.container.before(controls);
        }

        if (!document.getElementById("projectSearch")) {
            const search = document.createElement("input");
            search.id = "projectSearch";
            search.type = "search";
            search.placeholder = "프로젝트 검색...";
            controls.append(search);
        }

        if (!document.getElementById("projectCategory")) {
            const category = document.createElement("select");
            category.id = "projectCategory";

            category.innerHTML = `
                <option value="ALL">전체 카테고리</option>
                <option value="DATABASE">DATABASE</option>
                <option value="WEB_DEVELOPMENT">WEB DEVELOPMENT</option>
                <option value="PROGRAMMING">PROGRAMMING</option>
                <option value="OTHER">OTHER</option>
            `;

            controls.append(category);
        }

        if (!document.getElementById("projectReset")) {
            const reset = document.createElement("button");
            reset.id = "projectReset";
            reset.type = "button";
            reset.textContent = "초기화";
            controls.append(reset);
        }

        if (!document.getElementById("projectForm")) {
            const form = document.createElement("form");
            form.id = "projectForm";
            form.className = "project-form";

            form.innerHTML = `
                <h3>프로젝트 추가</h3>

                <input id="newProjectTitle"
                    placeholder="프로젝트 제목" required>

                <select id="newProjectCategory" required>
                    <option value="">카테고리 선택</option>
                    <option value="DATABASE">DATABASE</option>
                    <option value="WEB_DEVELOPMENT">WEB DEVELOPMENT</option>
                    <option value="PROGRAMMING">PROGRAMMING</option>
                    <option value="OTHER">OTHER</option>
                </select>

                <input id="newProjectTags"
                    placeholder="기술 태그 (쉼표로 구분)" required>

                <textarea id="newProjectDescription"
                    placeholder="프로젝트 설명" required></textarea>

                <button type="submit">프로젝트 등록</button>

                <p id="projectMessage" role="status"></p>
            `;

            this.container.after(form);
        }

        // 추가 UI 스타일
        if (!document.getElementById("projectControlStyle")) {
            const style = document.createElement("style");

            style.id = "projectControlStyle";

            style.textContent = `
                .project-controls,
                .project-form {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 12px;
                    margin: 25px 0;
                }

                .project-controls input,
                .project-controls select,
                .project-form input,
                .project-form select,
                .project-form textarea {
                    background: #181818;
                    color: #eeeeee;
                    border: 1px solid #444;
                    padding: 12px;
                    font: inherit;
                    min-width: 180px;
                }

                .project-form {
                    display: grid;
                    max-width: 600px;
                }

                .project-form textarea {
                    min-height: 90px;
                }

                .project-controls button,
                .project-form button {
                    background: #9bdc28;
                    color: #111;
                    border: 0;
                    padding: 12px 18px;
                    cursor: pointer;
                    font-weight: bold;
                }

                .project-empty {
                    color: #999;
                    padding: 25px 0;
                }

                #projectMessage {
                    color: #9bdc28;
                }
            `;

            document.head.append(style);
        }
    }

    // 버튼과 검색 이벤트 연결
    bindEvents() {
        document.getElementById("projectSearch")
            .addEventListener("input", () => this.updateProjects());

        document.getElementById("projectCategory")
            .addEventListener("change", () => this.updateProjects());

        document.getElementById("projectReset")
            .addEventListener("click", () => {
                document.getElementById("projectSearch").value = "";
                document.getElementById("projectCategory").value = "ALL";

                this.updateProjects();
            });

        document.getElementById("projectForm")
            .addEventListener("submit", event => {
                event.preventDefault();
                this.addProjectFromForm();
            });
    }

    // 프로젝트 목록 화면 갱신
    updateProjects() {
        const keyword =
            document.getElementById("projectSearch").value;

        const category =
            document.getElementById("projectCategory").value;

        const results = this.manager.search(keyword, category);

        this.renderer.render(results);

        let count = document.getElementById("projectCount");

        if (!count) {
            count = document.createElement("p");
            count.id = "projectCount";
            count.className = "section-description";
            this.container.before(count);
        }

        count.textContent =
            `Showing ${results.length} of ${this.manager.getAll().length} projects`;
    }

    // 새 프로젝트 등록
    addProjectFromForm() {
        const title =
            document.getElementById("newProjectTitle").value;

        const category =
            document.getElementById("newProjectCategory").value;

        const tags =
            document.getElementById("newProjectTags").value
                .split(",")
                .map(tag => tag.trim())
                .filter(tag => tag);

        const description =
            document.getElementById("newProjectDescription").value;

        const message =
            document.getElementById("projectMessage");

        try {
            if (!category || tags.length === 0) {
                throw new Error("카테고리와 기술 태그를 입력해 주세요.");
            }

            const project = new Project(
                title,
                category,
                description,
                tags
            );

            this.manager.addProject(project);

            document.getElementById("projectForm").reset();

            message.textContent = "프로젝트가 등록되었습니다.";

            this.updateProjects();

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // 모바일 메뉴 기능
    setupNavigation() {
        const menuToggle =
            document.getElementById("menuToggle");

        const navMenu =
            document.getElementById("navMenu");

        if (!menuToggle || !navMenu) return;

        menuToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("active");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });

        navMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // 스크롤 애니메이션
    setupScrollAnimation() {
        const sections =
            document.querySelectorAll(".section");

        if (!("IntersectionObserver" in window)) {
            sections.forEach(section =>
                section.classList.add("visible")
            );
            return;
        }

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        sections.forEach(section => observer.observe(section));
    }
}


// 프로그램 실행
document.addEventListener("DOMContentLoaded", () => {
    new PortfolioApp();
});
