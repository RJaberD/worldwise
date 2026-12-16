import { useNavigate } from "react-router-dom";
import Button from "./Button";
function BackButton() {
  const navigate = useNavigate();

  return (
    <Button
      type="back"
      onClick={(e) => {
        e.preventDefault(); // IN DOKMEH FORM RO SUBMIT NAKONE
        navigate(-1);
        // navigate(-4);
      }}
    >
      &larr; Back
    </Button>
  );
}

export default BackButton;
