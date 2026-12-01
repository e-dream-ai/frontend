import { Row } from "@infinidream/shared/components/row/row";
import { Spinner } from "@infinidream/shared/components/spinner/spinner";

export const Loader: React.FC = () => (
  <Row justifyContent="center" mt="2rem">
    <Spinner />
  </Row>
);
