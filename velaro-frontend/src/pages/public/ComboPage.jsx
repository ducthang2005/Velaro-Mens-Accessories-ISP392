import React from "react";
import ComboSection from "../../components/home/ComboSection";
import AiChatBox from "../../components/ai/AiChatBox";

export default function ComboPage() {
  return (
    <div className="bg-primary text-textPrimary font-body min-h-screen border-t border-borderColor">
      <div className="pt-10">
        <ComboSection />
      </div>
      <AiChatBox />
    </div>
  );
}
