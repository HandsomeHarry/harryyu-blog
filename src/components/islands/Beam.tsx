import { BorderBeam } from "border-beam";
import type { ReactNode } from "react";

export default function Beam({ children }: { children?: ReactNode }) {
  return (
    <BorderBeam size="md" colorVariant="sunset" theme="light" strength={0.9} borderRadius={14}>
      {children}
    </BorderBeam>
  );
}
