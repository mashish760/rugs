import React from "react";
import {
  ClipLoader,
  RingLoader,
  BeatLoader,
  DotLoader,
  CircleLoader,
  HashLoader,
  RiseLoader,
} from "react-spinners"; // Import different loaders

const LoadingButton = ({
  isLoading = true,
  type = "beat",
  color = "#fff",
  size = 20,
}) => {
  const renderLoader = () => {
    switch (type) {
      case "ring":
        return <RingLoader size={size} color={color} loading={isLoading} />;
      case "rise":
        return <RiseLoader size={size} color={color} loading={isLoading} />;
      case "hash":
        return <HashLoader size={size} color={color} loading={isLoading} />;
      case "dot":
        return <DotLoader size={size} color={color} loading={isLoading} />;
      case "circle":
        return <CircleLoader size={size} color={color} loading={isLoading} />;
      case "beat":
        return <BeatLoader size={size} color={color} loading={isLoading} />;
      case "clip":
      default:
        return <ClipLoader size={size} color={color} loading={isLoading} />;
    }
  };

  return (
    <div
      style={{
        position: "relative",

        cursor: isLoading ? "not-allowed" : "pointer",
      }}
    >
      {renderLoader()}
    </div>
  );
};

export default LoadingButton;
