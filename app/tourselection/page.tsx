"use client";
import React, { useState } from "react";
import Guide from "./components/Guide";

const Page = () => {
  const [steps, setSteps] = useState("Tour Dates");

  return (
    <div>
      {/* Make this container relative so that children can be absolutely positioned inside */}
      <div
        className="relative inset-0 z-0 h-56"
        style={{
          backgroundImage: "url('/selection.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Absolutely position this to center over image */}
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-3xl font-bold text-white drop-shadow-lg">
            {steps}
          </h1>
        </div>
      </div>

      <Guide setStep={setSteps} />
    </div>
  );
};

export default Page;
