// Project: 프로젝트 한 개의 정보와 유효성 규칙을 담당한다.
export class Project {
    constructor({ title, category, description, tags }) {
        this.title = String(title ?? "").trim();
        this.category = String(category ?? "").trim().toUpperCase();
        this.description = String(description ?? "").trim();
        this.tags = Array.isArray(tags)
            ? tags.map(tag => String(tag).trim()).filter(Boolean)
            : [];

        this.validate();
    }

    // 필수 정보가 없거나 허용하지 않은 카테고리이면 생성을 거부한다.
    validate() {
        const allowedCategories = ["DATABASE", "WEB", "PROGRAMMING"];

        if (!this.title || !this.description || this.tags.length === 0) {
            throw new Error("제목, 설명, 기술 태그를 모두 입력해야 합니다.");
        }

        if (!allowedCategories.includes(this.category)) {
            throw new Error("올바른 카테고리를 선택해야 합니다.");
        }
    }
}
