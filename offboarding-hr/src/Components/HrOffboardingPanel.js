
import React, { useState } from "react";
import OffboardingList from "./OffboardingList";
import ScheduleInterviews from "./ScheduleInterviews";
import FinalExitSummary from "./FinalExitSummary";
import "./hrside.css";

const HrOffboardingPanel = () => {
  const [activeTab, setActiveTab] = useState("list");

  const renderTab = () => {
    switch (activeTab) {
      case "list":
        return <OffboardingList />;
      case "interview":
        return <ScheduleInterviews />;
      case "summary":
        return <FinalExitSummary />;
      default:
        return null;
    }
  };

  return (
    <div className="hr-container">
      <h1 className="hr-header">HR Offboarding Panel</h1>

      <div className="tab-bar">
        <button className={activeTab === "list" ? "active" : ""} onClick={() => setActiveTab("list")}>
          📋 Requests
        </button>
        <button className={activeTab === "interview" ? "active" : ""} onClick={() => setActiveTab("interview")}>
          📅 Interviews
        </button>
        <button className={activeTab === "summary" ? "active" : ""} onClick={() => setActiveTab("summary")}>
          📄 Final Summary
        </button>
      </div>

      <div className="tab-content">{renderTab()}</div>
    </div>
  );
};

export default HrOffboardingPanel;
