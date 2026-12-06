import { create } from "zustand";

type Selection = {
  selectedRobotId: string | undefined;
  select: (id: string) => void;
};

export const useSelection = create<Selection>((set) => ({
  selectedRobotId: undefined,
  select: (id) => set({ selectedRobotId: id }),
}));
