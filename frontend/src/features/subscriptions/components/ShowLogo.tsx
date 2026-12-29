import defaultImage from "../../../assets/react.svg";

interface Props {
  name: string;
  showImage: boolean;
}

const ShowLogo = ({ name, showImage }: Props) => {
  return (
    <img
      className="w-14 h-14 bg-[#2E2E2E]"
      src={
        showImage
          ? `${import.meta.env.VITE_BACKEND}/subscriptions/logo/${name}`
          : defaultImage
      }
    />
  );
};

export default ShowLogo;
