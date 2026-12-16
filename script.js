
/*
    객체지향 포트폴리오 프로젝트

    Project
    - 프로젝트 하나의 정보 관리
    - 프로젝트 정보 유효성 검사

    ProjectManager
    - 여러 프로젝트 객체 관리
    - 검색 및 태그 필터링

    ProjectView
    - 프로젝트 화면 출력
    - 사용자 입력 및 이벤트 처리
*/


// =================================
// 1. Project 클래스
// =================================

class Project {

    constructor(title, description, tags = [], category = "PERSONAL PROJECT") {

        const cleanTitle = String(title ?? "").trim();
        const cleanDescription = String(description ?? "").trim();

        // 제목과 설명은 필수 입력 정보
        if (!cleanTitle) {
            throw new Error("프로젝트 제목을 입력해주세요.");
        }

        if (!cleanDescription) {
            throw new Error("프로젝트 설명을 입력해주세요.");
        }

        this.title = cleanTitle;
        this.description = cleanDescription;

        // 중복 태그 제거 및 공백 제거
        this.tags = [...new Set(
            tags.map(tag => String(tag).trim()).filter(Boolean)
        )];

        this.category = category;
    }

    // 검색어가 제목 또는 설명에 포함되는지 확인
    matchesKeyword(keyword) {

        const query = keyword.trim().toLowerCase();

        if (!query) {
            return true;
        }

        return this.title.toLowerCase().includes(query)
            || this.description.toLowerCase().includes(query);
    }

    // 선택한 기술 태그가 포함되어 있는지 확인
    hasTag(tag) {

        if (tag === "all") {
            return true;
        }

        return this.tags.some(
            projectTag =>
                projectTag.toLowerCase() === tag.toLowerCase()
        );
    }
}


// =================================
// 2. ProjectManager 클래스
// =================================

class ProjectManager {

    constructor(initialProjects = []) {

        this.projects = [];

        initialProjects.forEach(project => {
            this.addProject(project);
        });
    }

    // 프로젝트 객체 등록
    addProject(project) {

        if (!(project instanceof Project)) {
            throw new Error("Project 객체만 등록할 수 있습니다.");
        }

        this.projects.push(project);
    }

    // 프로젝트 검색 및 필터
    searchProjects(keyword = "", tag = "all") {

        return this.projects.filter(project => {

            return project.matchesKeyword(keyword)
                && project.hasTag(tag);

        });
    }

    // 전체 프로젝트 목록 반환
    getAllProjects() {

        return [...this.projects];
    }

    // 사용 중인 기술 태그 반환
    getAllTags() {

        const tags = this.projects.flatMap(
            project => project.tags
        );

        return [...new Set(tags)].sort();
    }
}


// =================================
// 3. ProjectView 클래스
// =================================

class ProjectView {

    constructor(manager) {

        this.manager = manager;

        this.listElement = document.getElementById("projectList");
        this.searchInput = document.getElementById("projectSearch");
        this.tagFilter = document.getElementById("tagFilter");
        this.resetButton = document.getElementById("resetProjects");
        this.countElement = document.getElementById("projectCount");
        this.messageElement = document.getElementById("projectMessage");

        this.form = document.getElementById("projectForm");
        this.formMessage = document.getElementById("formMessage");

        this.bindEvents();

        this.renderTagOptions();

        this.renderProjects(
            this.manager.getAllProjects()
        );
    }

    // 이벤트 연결
    bindEvents() {

        this.searchInput.addEventListener("input", () => {
            this.updateResults();
        });

        this.tagFilter.addEventListener("change", () => {
            this.updateResults();
        });

        this.resetButton.addEventListener("click", () => {
            this.resetFilters();
        });

        this.form.addEventListener("submit", event => {
            this.handleAddProject(event);
        });
    }

    // 태그 선택 목록 생성
    renderTagOptions() {

        this.tagFilter.replaceChildren();

        const allOption = document.createElement("option");

        allOption.value = "all";
        allOption.textContent = "모든 기술";

        this.tagFilter.appendChild(allOption);

        this.manager.getAllTags().forEach(tag => {

            const option = document.createElement("option");

            option.value = tag;
            option.textContent = tag;

            this.tagFilter.appendChild(option);
        });
    }

    // 검색 결과 갱신
    updateResults() {

        const keyword = this.searchInput.value;
        const tag = this.tagFilter.value;

        const results = this.manager.searchProjects(
            keyword,
            tag
        );

        this.renderProjects(results);
    }

    // 프로젝트 화면 출력
    renderProjects(projects) {

        this.listElement.replaceChildren();

        this.countElement.textContent =
            `Showing ${projects.length} of ${this.manager.getAllProjects().length} projects`;

        if (projects.length === 0) {

            this.messageElement.textContent =
                "검색 결과가 없습니다.";

            return;
        }

        this.messageElement.textContent = "";

        projects.forEach((project, index) => {

            const card = document.createElement("article");
            card.className = "project-card";

            const category = document.createElement("span");
            category.className = "project-category";
            category.textContent =
                `${String(index + 1).padStart(2, "0")} / ${project.category}`;

            const title = document.createElement("h3");
            title.textContent = project.title;

            const description = document.createElement("p");
            description.textContent = project.description;

            const tagsContainer = document.createElement("div");
            tagsContainer.className = "project-tags";

            project.tags.forEach(tag => {

                const tagElement = document.createElement("span");

                tagElement.textContent = tag;

                tagsContainer.appendChild(tagElement);
            });

            card.append(
                category,
                title,
                description,
                tagsContainer
            );

            this.listElement.appendChild(card);
        });
    }

    // 검색 조건 초기화
    resetFilters() {

        this.searchInput.value = "";
        this.tagFilter.value = "all";

        this.renderProjects(
            this.manager.getAllProjects()
        );

        this.messageElement.textContent =
            "검색 조건이 초기화되었습니다.";
    }

    // 새 프로젝트 추가
    handleAddProject(event) {

        event.preventDefault();

        this.formMessage.className = "form-message";

        const title =
            document.getElementById("newTitle").value;

        const description =
            document.getElementById("newDescription").value;

        const tags =
            document.getElementById("newTags").value
                .split(",")
                .map(tag => tag.trim())
                .filter(Boolean);

        try {

            // 새로운 Project 객체 생성
            const newProject = new Project(
                title,
                description,
                tags,
                "NEW PROJECT"
            );

            // Manager에게 등록 요청
            this.manager.addProject(newProject);

            // 새로운 프로젝트가 보이도록 전체 목록 표시
            this.searchInput.value = "";

            this.renderTagOptions();
            this.tagFilter.value = "all";

            this.renderProjects(
                this.manager.getAllProjects()
            );

            this.form.reset();

            this.formMessage.textContent =
                "프로젝트가 정상적으로 추가되었습니다.";

            this.formMessage.classList.add("success");

        } catch (error) {

            this.formMessage.textContent = error.message;

            this.formMessage.classList.add("error");
        }
    }
}


// =================================
// 4. 프로그램 실행
// =================================

document.addEventListener("DOMContentLoaded", () => {

    // 초기 프로젝트 데이터 생성
    const initialProjects = [

        new Project(
            "TPCH Database Project",
            "PostgreSQL을 활용하여 데이터베이스 쿼리와 실행 계획을 분석한 프로젝트입니다.",
            ["PostgreSQL", "SQL"],
            "DATABASE"
        ),

        new Project(
            "University Course Explorer",
            "JavaScript와 DataTables를 활용하여 대학 강의 정보를 검색하는 웹 과제입니다.",
            ["JavaScript", "DataTables"],
            "WEB DEVELOPMENT"
        ),

        new Project(
            "C++ Programming",
            "C++의 클래스와 객체, 배열 및 재귀 함수 등을 활용한 프로그래밍 과제입니다.",
            ["C++", "OOP"],
            "PROGRAMMING"
        )
    ];

    // 객체 생성 및 협력 관계 설정
    const projectManager =
        new ProjectManager(initialProjects);

    const projectView =
        new ProjectView(projectManager);


    // 모바일 메뉴
    const menuToggle =
        document.getElementById("menuToggle");

    const navMenu =
        document.getElementById("navMenu");

    const navLinks =
        document.querySelectorAll(".nav-menu a");

    menuToggle.addEventListener("click", () => {

        const isOpen =
            navMenu.classList.toggle("active");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    navLinks.forEach(link => {

        link.addEventListener("click", () => {

            navMenu.classList.remove("active");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );
        });
    });


    // 스크롤 애니메이션
    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("show");

                    observer.unobserve(entry.target);
                }
            });

        }, {
            threshold: 0.1
        });

        document.querySelectorAll(".section").forEach(section => {
            observer.observe(section);
        });

    } else {

        document.querySelectorAll(".section").forEach(section => {
            section.classList.add("show");
        });
    }

});
