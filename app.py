import os
import requests
import pandas as pd
import streamlit as st
from dotenv import load_dotenv

load_dotenv()
API_URL = os.getenv("API_URL", "http://127.0.0.1:8000")
st.set_page_config(page_title="Hireer", page_icon="🎯", layout="wide")

def api(method, path, **kwargs):
    try:
        response = requests.request(method, f"{API_URL}{path}", timeout=90, **kwargs)
        if not response.ok:
            try: detail = response.json().get("detail", response.text)
            except Exception: detail = response.text
            st.error(f"API error ({response.status_code}): {detail}")
            return None
        return response.json()
    except requests.RequestException:
        st.error("Cannot reach the backend. Start FastAPI in another terminal: uvicorn backend.main:app --reload")
        return None

st.title("🎯 Hireer")
st.caption("AI-assisted recruitment intelligence | transparent matching | human-in-the-loop")
with st.sidebar:
    st.header("Navigation")
    page = st.radio("Go to", ["Overview", "Create a job", "Upload resumes", "Candidate analysis"])
    st.divider()
    st.caption("Demo data stays in your local SQLite database.")
    st.caption("Scores are advisory, not hiring decisions.")

jobs = api("GET", "/jobs") or []
if page == "Overview":
    st.subheader("Recruitment overview")
    candidates = []
    for job in jobs:
        rows = api("GET", f"/jobs/{job['id']}/candidates") or []
        candidates.extend(rows)
    c1, c2, c3 = st.columns(3)
    c1.metric("Open roles", len(jobs))
    c2.metric("Candidates analysed", len(candidates))
    c3.metric("Average match score", f"{sum(x['match_score'] for x in candidates)/len(candidates):.1f}%" if candidates else "—")
    st.markdown("### Recent roles")
    if jobs:
        st.dataframe(pd.DataFrame([{"Role": j["title"], "Required skills": j["required_skills"], "Job ID": j["id"]} for j in jobs]), use_container_width=True, hide_index=True)
    else:
        st.info("Start by creating a job description.")
    if candidates:
        st.markdown("### Candidate matching snapshot")
        df = pd.DataFrame([{"Candidate": c["name"], "Role": next((j["title"] for j in jobs if j["id"] == c["job_id"]), ""), "Match": c["match_score"], "Skill match": c["skill_score"]} for c in candidates])
        st.dataframe(df.sort_values("Match", ascending=False), use_container_width=True, hide_index=True)
        st.bar_chart(df.set_index("Candidate")[["Match", "Skill match"]])
elif page == "Create a job":
    st.subheader("Create a job")
    with st.form("job_form"):
        title = st.text_input("Job title", placeholder="AI Development Intern")
        description = st.text_area("Job description", height=220, placeholder="Paste responsibilities and requirements...")
        skills = st.text_input("Required skills (comma-separated)", placeholder="Python, Machine Learning, LLMs, APIs, SQL")
        submitted = st.form_submit_button("Create job", type="primary")
    if submitted:
        if not title.strip() or len(description.strip()) < 20:
            st.warning("Enter a title and a job description of at least 20 characters.")
        else:
            result = api("POST", "/jobs", json={"title": title, "description": description, "required_skills": [s.strip() for s in skills.split(",") if s.strip()]})
            if result: st.success(f"Created {result['title']} (Job ID: {result['id']})")
elif page == "Upload resumes":
    st.subheader("Upload candidate resumes")
    if not jobs:
        st.info("Create a job first.")
    else:
        selected = st.selectbox("Select job", jobs, format_func=lambda j: f"{j['title']} (ID {j['id']})")
        name = st.text_input("Candidate name (optional; can be edited)")
        uploaded = st.file_uploader("Choose resume", type=["pdf", "docx", "txt"])
        if st.button("Analyse resume", type="primary", disabled=uploaded is None):
            result = api("POST", f"/jobs/{selected['id']}/candidates",
                         data={"candidate_name": name},
                         files={"file": (uploaded.name, uploaded.getvalue(), uploaded.type or "application/octet-stream")})
            if result:
                st.success(f"Processed {result['name']}")
                st.metric("Initial match score", f"{result['match_score']:.1f}%")
                st.caption("This score is a heuristic signal, not a probability of job success.")
elif page == "Candidate analysis":
    st.subheader("Candidate analysis")
    if not jobs:
        st.info("Create a job and upload a resume first.")
    else:
        selected = st.selectbox("Select job", jobs, format_func=lambda j: f"{j['title']} (ID {j['id']})")
        candidates = api("GET", f"/jobs/{selected['id']}/candidates") or []
        if not candidates:
            st.info("No resumes uploaded for this role yet.")
        else:
            candidate = st.selectbox("Select candidate", candidates, format_func=lambda c: f"{c['name']} — {c['match_score']:.1f}%")
            left, right = st.columns(2)
            left.metric("Overall match", f"{candidate['match_score']:.1f}%")
            right.metric("Skill overlap", f"{candidate['skill_score']:.1f}%")
            result = api("GET", f"/candidates/{candidate['id']}/analysis")
            if result:
                match = result["match"]
                st.markdown("#### Skills found in resume")
                st.write(", ".join(match["resume_skills"]) or "No recognised skills found.")
                a, b = st.columns(2)
                with a:
                    st.markdown("**Matched required skills**")
                    st.success(", ".join(match["matched_skills"]) or "None detected")
                with b:
                    st.markdown("**Skills not detected**")
                    st.warning(", ".join(match["missing_skills"]) or "None")
                st.caption("A skill not detected may still be present in the resume in a different form. Review the original document.")
                if st.button("Generate LLM explanation and interview questions", type="primary"):
                    with st.spinner("Generating insight..."):
                        insight = api("POST", f"/candidates/{candidate['id']}/insight")
                    if insight: st.markdown(insight["insight"])
st.divider()
st.caption("Hireer is a portfolio prototype. Use consented, synthetic or appropriately authorised data. Do not use protected characteristics or automated rejection.")
