// ProjectManager: 원본 목록을 보관하고 검색·필터·등록을 담당한다.
import { Project } from "./Project.js";

export class ProjectManager {
    #projects = [];

    constructor(initialProjects = []) {
        initialProjects.forEach(data => this.addProject(data));
    }

    addProject(data) {
        // Project가 먼저 검증하므로 잘못된 데이터는 목록에 들어가지 않는다.
        const project = data instanceof Project ? data : new Project(data);
        this.#projects.push(project);
        return project;
    }

    getAll() {
        // 외부에서 원본 배열을 직접 변경하지 못하도록 새 배열을 반환한다.
        return [...this.#projects];
    }

    findProjects(keyword = "", category = "ALL") {
        const word = keyword.trim().toLowerCase();

        return this.#projects.filter(project => {
            const searchableText = [
                project.title,
                project.description,
                project.category,
                ...project.tags
            ].join(" ").toLowerCase();

            const matchesKeyword = searchableText.includes(word);
            const matchesCategory =
                category === "ALL" || project.category === category;

            return matchesKeyword && matchesCategory;
        });
    }
}
