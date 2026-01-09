export interface UserSkill {
    id: number;
    area: string;
    level: number;
    last_updated: string;
}

export interface SkillSnapshot {
    [key: string]: string;
}

export interface ExamResponse {
    analysis: {
        area: string;
        nivel: number;
        razonamiento: string;
        errores: string[];
        confianza: string;
        fatiga: string;
        potencial: string;
        observaciones: string;
    };
    session_state: {
        skill_snapshot: SkillSnapshot;
        trends: Record<string, string>;
        unified_prompt_preview: string;
    };
}

const API_BASE_URL = "http://localhost:8000/api";

export async function fetchUserSkills(): Promise<UserSkill[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/diagnosis/skills`);
        if (!response.ok) throw new Error("Failed to fetch skills");
        return await response.json();
    } catch (error) {
        console.error("Error fetching skills:", error);
        return [];
    }
}

export async function fetchProgressHistory(): Promise<any[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/diagnosis/progress-history`);
        if (!response.ok) throw new Error("Failed to fetch progress history");
        return await response.json();
    } catch (error) {
        console.error("Error fetching progress history:", error);
        return [];
    }
}

export async function fetchBenchmarking(): Promise<any[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/diagnosis/benchmarking`);
        if (!response.ok) throw new Error("Failed to fetch benchmarking");
        return await response.json();
    } catch (error) {
        console.error("Error fetching benchmarking:", error);
        return [];
    }
}

export async function submitExam(payload: any): Promise<ExamResponse | null> {
    try {
        const response = await fetch(`${API_BASE_URL}/diagnosis`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("Failed to submit exam");
        return await response.json();
    } catch (error) {
        console.error("Error submitting exam:", error);
        return null;
    }
}
