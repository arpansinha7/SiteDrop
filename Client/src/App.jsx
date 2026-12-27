import { useRef, useState } from "react";

function App()
{
  const [ files, setFiles ] = useState([]);
  const [ dragging, setDragging ] = useState(false);
  const [ status, setStatus ] = useState("idle");
  const [ message, setMessage ] = useState("");
  const fileRef = useRef(null);
  const folderRef = useRef(null);

  const addFiles = (selectedFiles) => {
    const allowed = /\.(html|css|js)$/i;

    const selected = Array.from(selectedFiles);
    const valid = selected.filter((file) => allowed.test(file.name));

    setFiles((previousFiles) => {
      const combined = [...previousFiles];

      valid.forEach((file) => {
        const path = file.webkitRelativePath || file.name;

        const alreadyExists = combined.some(
          (existingFile) => (existingFile.webkitRelativePath || existingFile.name) === path
        );

        if(!alreadyExists)
        {
          combined.push(file);
        }
      });

      return combined;
    });

    if(valid.length !== selected.length)
    {
      setMessage("Only HTML, CSS and JS files are supported.");
    }
    else
    {
      setMessage("");
    }

    setStatus("idle");
  };

  const removeFile = (index) => {
    setFiles((previousFiles) => previousFiles.filter((_, i) => i != index));
    setStatus("idle");
    setMessage("");
  };

  const formatSize = (size) => {

    if(size < 1024)
    {
      return `${size} B`;
    }

    if(size < 1024 * 1024)
    {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

}