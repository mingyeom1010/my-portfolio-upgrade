// ProjectRenderer: 전달받은 프로젝트를 HTML 카드로 표현한다.
export class ProjectRenderer {
    constructor(gridElement, countElement, emptyElement) {
        this.grid = gridElement;
        this.count = countElement;
        this.emptyMessage = emptyElement;
    }

    render(projects, totalCount) {
        this.grid.replaceChildren();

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

            const tags = document.createElement("div");
            tags.className = "project-tags";

            project.tags.forEach(tagText => {
                const tag = document.createElement("span");
                tag.textContent = tagText;
                tags.appendChild(tag);
            });

            card.append(category, title, description, tags);
            this.grid.appendChild(card);
        });

        this.count.textContent =
            `Showing ${projects.length} of ${totalCount} projects`;
        this.emptyMessage.hidden = projects.length !== 0;
    }
}
