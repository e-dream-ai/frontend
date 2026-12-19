import { Footer as SharedFooter } from "@infinidream/shared/components/footer/footer";

export const Footer: React.FC = () => (
  <SharedFooter
    repo="frontend"
    commit={import.meta.env.VITE_COMMIT_REF}
    branch={import.meta.env.VITE_BRANCH}
    buildDate={import.meta.env.VITE_BUILD_DATE}
  />
);
