// PortfolioApp: 사용자 입력을 받아 Manager와 Renderer를 연결한다.
import { ProjectManager } from "./ProjectManager.js";
import { ProjectRenderer } from "./ProjectRenderer.js";

class PortfolioApp {
    constructor() {
        this.manager = new ProjectManager([
            {
                title: "TPCH Database Project",
                category: "DATABASE",
                description: "PostgreSQL을 활용하여 데이터베이스 쿼리와 실행 계획(EXPLAIN ANALYZE)을 분석한 프로젝트입니다.",
                tags: ["PostgreSQL", "SQL"]
            },
            {
                title: "University Course Explorer",
                category: "WEB",
                description: "JavaScript와 DataTables를 활용하여 대학 강의 정보를 표시하고 검색하는 웹 과제입니다.",
                tags: ["JavaScript", "DataTables"]
            },
            {
                title: "C++ Programming",
                category: "PROGRAMMING",
                description: "C++의 클래스와 객체, 배열 및 재귀 함수 등을 활용한 프로그래밍 과제를 수행했습니다.",
                tags: ["C++", "OOP"]
            }
        ]);

        this.searchInput = document.getElementById("projectSearch");
        this.categoryFilter = document.getElementById("categoryFilter");
        this.resetButton = document.getElementById("resetProjects");
        this.form = document.getElementById("projectForm");
        this.formMessage = document.getElementById("formMessage");

        this.renderer = new ProjectRenderer(
            document.getElementById("projectsGrid"),
            document.getElementById("projectCount"),
            document.getElementById("emptyMessage")
        );

        this.bindEvents();
        this.updateProjects();
        this.setupNavigation();
        this.setupScrollAnimation();
    }

    bindEvents() {
        this.searchInput.addEventListener("input", () => this.updateProjects());
        this.categoryFilter.addEventListener("change", () => this.updateProjects());

        this.resetButton.addEventListener("click", () => {
            this.searchInput.value = "";
            this.categoryFilter.value = "ALL";
            this.updateProjects();
        });

        this.form.addEventListener("submit", event => {
            event.preventDefault();
            this.addProjectFromForm();
        });
    }

    updateProjects() {
        const result = this.manager.findProjects(
            this.searchInput.value,
            this.categoryFilter.value
        );

        this.renderer.render(result, this.manager.getAll().length);
    }

    addProjectFromForm() {
        const title = document.getElementById("newTitle").value;
        const category = document.getElementById("newCategory").value;
        const description = document.getElementById("newDescription").value;
        const tags = document.getElementById("newTags").value
            .split(",")
            .map(tag => tag.trim())
            .filter(Boolean);

        try {
            this.manager.addProject({ title, category, description, tags });
            this.form.reset();
            this.formMessage.textContent = "프로젝트가 정상적으로 등록되었습니다.";
            this.formMessage.classList.remove("error");
            this.searchInput.value = "";
            this.categoryFilter.value = "ALL";
            this.updateProjects();
        } catch (error) {
            this.formMessage.textContent = error.message;
            this.formMessage.classList.add("error");
        }
    }

    setupNavigation() {
        const menuToggle = document.getElementById("menuToggle");
        const navMenu = document.getElementById("navMenu");

        if (!menuToggle || !navMenu) return;

        menuToggle.addEventListener("click", () => {
            navMenu.classList.toggle("active");
            menuToggle.setAttribute(
                "aria-expanded",
                navMenu.classList.contains("active")
            );
        });

        document.querySelectorAll(".nav-menu a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    setupScrollAnimation() {
        const sections = document.querySelectorAll(".section");

        if (!("IntersectionObserver" in window)) {
            sections.forEach(section => section.classList.add("show"));
            return;
        }

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        sections.forEach(section => observer.observe(section));
    }
}

// 페이지가 준비되면 애플리케이션 객체를 한 번 생성한다.
new PortfolioApp();
