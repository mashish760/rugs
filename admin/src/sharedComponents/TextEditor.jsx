import React, { useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const TextEditor = (props) => {
  const { value, setValue } = props;
  const quillRef = useRef(null);

  const handleWrapperClick = () => {
    if (quillRef.current) {
      // Access the underlying editor and focus
      quillRef.current.getEditor().focus();
    }
  };

  const modules = {
    toolbar: [
      [{ header: [1, 2, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["link", "image"],
      [{ align: [] }],
      [{ color: [] }, { background: [] }],
      ["clean"],
    ],
  };

  return (
    <div
      onClick={handleWrapperClick}
      className="border-grey300 border-[1px] rounded-[4px] max-h-[300px] overflow-y-auto scrollbar-none"
    >
      <ReactQuill
        ref={quillRef}
        value={value}
        onChange={setValue}
        modules={modules}
        theme="snow"
        className="h-full"
      style={{
        minHeight:props.no_height? "190px" : "200px"
      }}
      />
    </div>
  );
};

export default TextEditor;
