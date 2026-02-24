import { createContext, useContext, useState, useEffect, useRef } from "react";
import { useAuth } from "./useAuth";
import { DefaultLoader, Toast } from "shared/components";

interface ListItem {
  label: string;
  value: number;
}

type StaticData = {
  drugFrequencies: ListItem[];
  drugIntakePatterns: ListItem[];
};

const StaticDataContext = createContext<StaticData | null>(null);

export function StaticDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [staticData, setStaticData] = useState<StaticData>({
    drugFrequencies: [],
    drugIntakePatterns: [],
  });

  const isMounted = useRef(true);

  useEffect(() => {
    Promise.all([api.getDrugFrequencies(), api.getDrugIntakePatterns()])
      .then(([drugFrequencies, drugIntakePatterns]) => {
        if (!isMounted.current) return;
        setStaticData({
          drugFrequencies: drugFrequencies.map((f) => ({
            label: `${f.acronym} (${f.title})`,
            value: f.id,
          })),
          drugIntakePatterns: drugIntakePatterns.map((p) => ({
            label: `${p.acronym} (${p.title})`,
            value: p.id,
          })),
        });
      })
      .catch((e) => {
        console.error(e);
        Toast.show({
          type: "error",
          text1: "Failed to load data",
          text2: "There seems to be an issue with the server, please try again",
        });
      })
      .finally(() => {
        if (!isMounted.current) return;
        setLoading(false);
      });

    return () => {
      isMounted.current = false;
    };
  }, [api]);

  if (loading) {
    return <DefaultLoader />;
  }

  return (
    <StaticDataContext.Provider value={staticData}>
      {children}
    </StaticDataContext.Provider>
  );
}

export function useStaticData() {
  const context = useContext(StaticDataContext);
  if (!context) {
    throw new Error("useStaticData must be used within a StaticDataProvider");
  }
  return context;
}
