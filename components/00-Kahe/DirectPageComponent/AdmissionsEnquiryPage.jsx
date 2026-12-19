"use client";

import { useState } from "react";
import data from "@/JSON/Admission/admissionsEnquiry.json";
import { Admissions } from "@/JSON/ACADEMIC/Overview";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import Sidebar2 from "@/components/00-Kahe/common-components/Sidebar2";

const INITIAL_FORM = {
  studentName: "",
  mobileNumber: "",
  email: "",
  parentName: "",
  parentContact: "",
  courseCategory: "",
  courseProgram: "",
  quizAnswer: "",
};

const AdmissionsEnquiryPage = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const breadcrumbItems = [
    { label: "Admissions", href: "admissions" },
    { label: "Admissions Enquiry" },
  ];

  const categories = data?.enquiry?.courseCategories || [];
  const selectedCategoryObj = categories.find(
    (c) => c.label === form.courseCategory
  );
  const availableCourses = selectedCategoryObj?.courses || [];

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "courseCategory" ? { courseProgram: "" } : {}),
    }));
    if (status.message) setStatus({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.studentName.trim() ||
      !form.mobileNumber.trim() ||
      !form.email.trim() ||
      !form.parentName.trim() ||
      !form.parentContact.trim() ||
      !form.courseCategory ||
      !form.courseProgram
    ) {
      setStatus({
        type: "error",
        message: "Please fill in all mandatory fields before submitting.",
      });
      return;
    }

    if (form.quizAnswer.trim() !== "13") {
      setStatus({
        type: "error",
        message: "Please enter the correct answer to 20 - 7.",
      });
      return;
    }

    setSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch("/api/chatbot/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.studentName.trim(),
          email: form.email.trim(),
          phone: form.mobileNumber.trim(),
          subject: `Admission Enquiry - ${form.courseCategory}`,
          message: [
            `Parent / Guardian Name: ${form.parentName.trim()}`,
            `Parent Contact Number: ${form.parentContact.trim()}`,
            `Course Category: ${form.courseCategory}`,
            `Course Preferred: ${form.courseProgram}`,
          ].join(" | "),
        }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Unable to submit enquiry.");
      }

      setStatus({
        type: "success",
        message: `Thank you! Your admission enquiry (${result.enquiry?.id}) has been submitted successfully.`,
      });
      setForm(INITIAL_FORM);
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error?.message || "Something went wrong while submitting your enquiry.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <InnerBanner data={data?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} />
      </section>

      <main className="section-wid section-bg1 kahe-enquiry-page">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5 align-items-start">
            <div className="col-lg-8">
              <div className="p-4 p-md-5 bg-white shadow-sm rounded-3 border">
                <h2 className="decor-ti mb-2">{data?.enquiry?.title}</h2>
                {data?.enquiry?.subtitle && (
                  <p className="text-secondary mb-4">{data.enquiry.subtitle}</p>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-4">
                    <div className="col-md-6">
                      <label htmlFor="studentName" className="form-label fw-semibold">
                        Student Name *
                      </label>
                      <input
                        id="studentName"
                        type="text"
                        className="form-control"
                        placeholder="Student Name"
                        value={form.studentName}
                        onChange={handleChange("studentName")}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="mobileNumber" className="form-label fw-semibold">
                        Mobile Number *
                      </label>
                      <input
                        id="mobileNumber"
                        type="tel"
                        className="form-control"
                        placeholder="Mobile Number"
                        value={form.mobileNumber}
                        onChange={handleChange("mobileNumber")}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="studentEmail" className="form-label fw-semibold">
                        Your Email *
                      </label>
                      <input
                        id="studentEmail"
                        type="email"
                        className="form-control"
                        placeholder="Your email"
                        value={form.email}
                        onChange={handleChange("email")}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="parentName" className="form-label fw-semibold">
                        Parent / Guardian Name *
                      </label>
                      <input
                        id="parentName"
                        type="text"
                        className="form-control"
                        placeholder="Parent / Guardian Name"
                        value={form.parentName}
                        onChange={handleChange("parentName")}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="parentContact" className="form-label fw-semibold">
                        Parent Contact Number *
                      </label>
                      <input
                        id="parentContact"
                        type="tel"
                        className="form-control"
                        placeholder="Parent Contact Number"
                        value={form.parentContact}
                        onChange={handleChange("parentContact")}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="courseCategory" className="form-label fw-semibold">
                        Courses Preferred *
                      </label>
                      <select
                        id="courseCategory"
                        className="form-select"
                        value={form.courseCategory}
                        onChange={handleChange("courseCategory")}
                        required
                      >
                        <option value="">—Please choose an option—</option>
                        {categories.map((cat) => (
                          <option key={cat.label} value={cat.label}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="courseProgram" className="form-label fw-semibold">
                        Select Programme *
                      </label>
                      <select
                        id="courseProgram"
                        className="form-select"
                        value={form.courseProgram}
                        onChange={handleChange("courseProgram")}
                        disabled={!form.courseCategory}
                        required
                      >
                        <option value="">—Please choose an option—</option>
                        {availableCourses.map((course) => (
                          <option key={course} value={course}>
                            {course}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="quizAnswer" className="form-label fw-semibold">
                        20 - 7 = ? *
                      </label>
                      <input
                        id="quizAnswer"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        className="form-control"
                        placeholder="Enter answer"
                        value={form.quizAnswer}
                        onChange={handleChange("quizAnswer")}
                        required
                      />
                    </div>

                    <div className="col-12 d-flex flex-wrap justify-content-between align-items-center gap-3 pt-2">
                      <span className="text-danger fw-medium">
                        {data?.enquiry?.mandatoryNote}
                      </span>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="kahe-btn-primary rbt-btn hover-icon-reverse"
                      >
                        <span className="icon-reverse-wrapper">
                          <span className="btn-text">
                            {submitting ? "Submitting..." : data?.enquiry?.submitText}
                          </span>
                          <span className="btn-icon">
                            <i className="feather-arrow-right"></i>
                          </span>
                          <span className="btn-icon">
                            <i className="feather-arrow-right"></i>
                          </span>
                        </span>
                      </button>
                    </div>

                    {status.message && (
                      <div className="col-12">
                        <div
                          role="alert"
                          className={`alert mb-0 ${
                            status.type === "success"
                              ? "alert-success"
                              : "alert-danger"
                          }`}
                        >
                          {status.message}
                        </div>
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {data?.enquiry?.image && (
              <div className="col-lg-4">
                <div className="overflow-hidden rounded-3 shadow-sm border bg-white">
                  <img
                    src={data.enquiry.image}
                    alt={data.enquiry.imageAlt || "Admission"}
                    className="w-100 h-auto d-block"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Sidebar2 subMenu={Admissions} />

      <style jsx>{`
        .kahe-enquiry-page :global(input.form-control),
        .kahe-enquiry-page :global(select.form-select) {
          height: 50px;
          font-size: 15px;
          line-height: 1.4;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #d5ddd8;
          background-color: #fff;
        }
        .kahe-enquiry-page :global(select.form-select) {
          padding-right: 36px;
        }
        .kahe-enquiry-page :global(input.form-control:focus),
        .kahe-enquiry-page :global(select.form-select:focus) {
          border-color: #116338;
          box-shadow: 0 0 0 0.2rem rgba(17, 99, 56, 0.15);
        }
      `}</style>
    </>
  );
};

export default AdmissionsEnquiryPage;
