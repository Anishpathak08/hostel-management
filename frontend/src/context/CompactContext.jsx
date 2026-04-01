import { createContext, useContext, useState, useEffect } from "react";

const CompactContext = createContext();

export const CompactProvider = ({ children }) => {
  const [isCompact, setIsCompact] = useState(() => {
    return localStorage.getItem("hostelms-compact") === "true";
  });

  const toggleCompact = () => setIsCompact((prev) => !prev);

  useEffect(() => {
    localStorage.setItem("hostelms-compact", isCompact ? "true" : "false");
  }, [isCompact]);

  return (
    <CompactContext.Provider value={{ isCompact, setIsCompact, toggleCompact }}>
      {children}
    </CompactContext.Provider>
  );
};

export const useCompact = () => useContext(CompactContext);
