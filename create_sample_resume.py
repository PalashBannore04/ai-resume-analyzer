"""
Sample Resume Generator Script
Generates a realistic student resume in DOCX format (sample_resume.docx)
for testing the AI Resume Analyzer right away.
"""

import os
import docx

def create_sample_resume():
    doc = docx.Document()

    # Candidate Name & Contact
    doc.add_heading("Alex Rivera", level=0)
    doc.add_paragraph("Email: alex.rivera@example.com | Phone: +1 (555) 019-2834 | GitHub: github.com/alexrivera-ds | LinkedIn: linkedin.com/in/alexrivera")

    # Professional Summary
    doc.add_heading("Professional Summary", level=1)
    doc.add_paragraph(
        "Computer Science & Engineering (Data Science) senior with hands-on experience in machine learning, "
        "natural language processing, and scalable backend development. Proficient in Python, SQL, and PyTorch, "
        "with demonstrated success deploying predictive models and building RESTful web services."
    )

    # Education
    doc.add_heading("Education", level=1)
    p_edu = doc.add_paragraph()
    p_edu.add_run("Bachelor of Technology in Computer Science & Engineering (Data Science)\n").bold = True
    p_edu.add_run("XYZ University | CGPA: 8.8 / 10.0 | Expected Graduation: May 2026\n")
    p_edu.add_run("Relevant Coursework: Machine Learning, Deep Learning, Data Structures & Algorithms, Database Management Systems, Cloud Computing.")

    # Technical Skills
    doc.add_heading("Technical Skills", level=1)
    doc.add_paragraph(
        "Languages: Python, SQL, JavaScript, C++\n"
        "Frameworks & Libraries: PyTorch, Scikit-Learn, Pandas, NumPy, FastAPI, React, Flask\n"
        "Databases & Tools: PostgreSQL, Git, Docker, Linux, Postman\n"
        "Core Concepts: Model Evaluation, Exploratory Data Analysis (EDA), REST APIs, Data Pipelines"
    )

    # Projects
    doc.add_heading("Technical Projects", level=1)

    p1 = doc.add_paragraph()
    p1.add_run("AI Customer Churn Prediction Engine | Python, Scikit-Learn, FastAPI\n").bold = True
    p1.add_run("• Developed a customer retention prediction model using XGBoost on a dataset of 50,000+ telecom customer records.\n")
    p1.add_run("• Achieved an 89.4% ROC-AUC score and reduced feature dimensionality by 35% through PCA and correlation analysis.\n")
    p1.add_run("• Packaged model into a FastAPI microservice with sub-50ms inference latency.\n")

    p2 = doc.add_paragraph()
    p2.add_run("Multimodal Medical Document Analyzer | PyTorch, Hugging Face, React\n").bold = True
    p2.add_run("• Built a clinical report summarization tool utilizing fine-tuned transformer models for biomedical text.\n")
    p2.add_run("• Designed an interactive React dashboard with drag-and-drop document upload and real-time visualization.\n")

    # Experience / Internships
    doc.add_heading("Work Experience", level=1)
    p_exp = doc.add_paragraph()
    p_exp.add_run("Machine Learning Intern | DataTech Innovations\n").bold = True
    p_exp.add_run("June 2025 – August 2025 | Remote\n")
    p_exp.add_run("• Automated data cleaning and preprocessing pipelines for time-series sensor data using Pandas and SQL.\n")
    p_exp.add_run("• Improved baseline forecasting model accuracy by 14% through engineered rolling window statistics.\n")
    p_exp.add_run("• Collaborated with engineering leads in bi-weekly Agile sprints.")

    output_path = "sample_resume.docx"
    doc.save(output_path)
    print(f"Sample resume created successfully at: {os.path.abspath(output_path)}")

if __name__ == "__main__":
    create_sample_resume()

