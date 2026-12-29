import { useRef, useState } from "react";

function App()
{
  const [ files, setFiles ] = useState([]);
  const [ dragging, setDragging ] = useState(false);
  const [ status, setStatus ] = useState("idle");
  const [ message, setMessage ] = useState("");
  const [ websiteUrl, setWebsiteUrl ] = useState("");
  const fileRef = useRef(null);
  const folderRef = useRef(null);

  const addFiles = (selectedFiles) => {
    const allowed = /\.(html|css|js|png|jpe?g)$/i;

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
      setMessage("Unsupported file type.");
      setStatus('error');
    }
    else
    {
      setMessage("");
      setStatus('idle');
    }

    setWebsiteUrl('');
  };

  const removeFile = (index) => {
    setFiles((previousFiles) => previousFiles.filter((_, i) => i != index));
    setStatus("idle");
    setMessage("");
    setWebsiteUrl("");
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

  const uploadFiles = async () => {

    if(files.length === 0)
    {
      setMessage("Please select your website files first.");
      setStatus("error");
      return;
    }

    const hasIndex = files.some(
      (file) => file.name.toLowerCase() === "index.html"
    );

    if(!hasIndex)
    {
      setMessage("Your website must contain an index.html file.");
      setStatus("error");
      return;
    }
    
    if(files.length > 50)
    {
      setMessage('You can upload a maximum of 50 files.');
      setStatus('error');
      return;
    }

    const oversizedFile = files.find(
      (file) => file.size > 5 * 1024 * 1024
    );

    if(oversizedFile)
    {
      setMessage(`${oversizedFile.name} exceeds the 5MB file limit.`);
      setStatus('error');
      return;
    }
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("websiteFiles", file, file.webkitRelativePath || file.name);
    });

    try
    {
      setStatus('uploading');
      setMessage('Uploading your website...');

      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            body: formData
      });


      console.log(`${API_URL}`);

      const result = await response.json();

      if(!response.ok)
      {
        throw new Error(result.message || "Upload failed.");
      }

      setStatus("success");
      setMessage(result.message || "Website uploaded successfully!");
      setWebsiteUrl(result.websiteUrl);
    }
    catch(error)
    {
      setStatus('error');
      setMessage(error.message || 'Something went wrong.');
    }
  
  };

      const copyUrl = async () => {
      
      try
      {
        await navigator.clipboard.writeText(websiteUrl);
        setMessage('Website URL copied successfully.');
      }
      catch
      {
        setMessage('Unable to copy URL. Please copy it manually.');
      }
    };  

  return(
    <div className="min-h-screen w-full bg-[#F7F7F2] text-[#202923]">


      <header className="border-b border-[#E1E4DC]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#315C49] text-xl font-bold text-white">
              S
            </div>

            <h1 className="text-xl font-bold tracking-tight">
              SiteDrop
            </h1>
          </div>

          <a href="#about" className="text-sm font-medium text-[#52645A] transition hover:text-[#315C49]">
            About
           </a> 

        </div>
      </header>


      <main className="mx-auto max-w-3xl px-5 py-16">


        <section className="mb-10">
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Deploy your website
          </h2>

          <p className="mt-4 text-base text-[#667269]">
            Upload your static website and get a shareable URL.
          </p>
        </section>

        <section className="rounded-xl border border-[#E1E4DC] bg-white p-5 sm:p-8">

          <div className="mb-6 flex items-center justify-between">

            <div>
              <h3 className="text-xl font-semibold">
                Upload your website
              </h3>

              <p className="mt-1 text-sm text-[#78847B]">
                Select files or upload an entire folder.
              </p>
            </div>

            <span className="text-3xl text-[#47745A]">☁</span>

          </div>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              addFiles(event.dataTransfer.files);
            }}
            className={`rounded-xl border border-dashed px-5 py-12 text-center transition ${
              dragging ? "border-[#47745A] bg-[#EDF3ED]" : "border-[#AAB9AD] bg-[#F8FAF7] hover:border-[#47745A]"
            }`}
          >

            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#EDF1EB] text-3xl text-[#47745A]">
              ↑
            </div>

            <h4 className="font-semibold">
              Drag and drop your files here
            </h4>

            <p className="mt-2 text-sm text-[#78847B]">
              or choose files from your computer
            </p>


            <div className="mt-6 flex flex-wrap justify-center gap-3">

              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="rounded-md border border-[#D5DDD4] bg-white px-5 py-2.5 text-sm font-medium text-[#34463A] transition hover:bg-[#EDF1EB]"
              >
                Select Files
              </button>

              <button
                type="button"
                onClick={() => folderRef.current.click()}
                className="rounded-md bg-[#315C49] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#254936]"
              >
                Select Folder
              </button>

            </div>

            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".html,.css,.js, .png, .jpg, .jpeg"
              hidden
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />


            <input
              ref={folderRef}
              type="file"
              webkitdirectory=""
              multiple
              hidden
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />

            <p className="mt-6 text-xs text-[#78847B]">
              Supported formats: HTML, CSS and JS
            </p>

          </div>


          <div className="mt-8">

            <div className="mb-4 flex items-center justify-between">

              <h4 className="text-sm font-semibold">
                Selected files
              </h4>

              <span className="rounded-full bg-[#EDF1EB] px-3 py-1 text-xs text-[#667269]">
                {files.length} files
              </span>

            </div>

            {files.length === 0 ? (

              <div className="rounded-xl border border-[#E1E4DC] bg-[#F8FAF7] py-9 text-center">

                <p className="text-3xl">📁</p>

                <p className="mt-3 text-sm text-[#34463A]">
                  No files selected yet
                </p>

                <p className="mt-1 text-xs text-[#78847B]">
                  Your selected files will appear here.
                </p>

              </div>

            ) : (

              <div className="max-h-64 space-y-2 overflow-y-auto">

                {files.map((file, index) => (

                  <div
                    key={`${file.webkitRelativePath || file.name}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E1E4DC] bg-white p-3"
                  >

                    <div className="flex min-w-0 items-center gap-3">

                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#EDF1EB] text-lg">
                        {file.name.toLowerCase().endsWith(".html")
                          ? "🌐"
                          : file.name.toLowerCase().endsWith(".css")
                          ? "🎨"
                          : "⚡"}
                      </span>

                      <div className="min-w-0">

                        <p className="break-all text-sm font-medium">
                          {file.name}
                        </p>

                        <p className="break-all text-xs text-[#78847B]">
                          {file.webkitRelativePath || file.name}
                        </p>

                      </div>

                    </div>

                    <div className="flex shrink-0 items-center gap-3">

                      <span className="text-xs text-[#667269]">
                        {formatSize(file.size)}
                      </span>

                      <button
                        type="button"
                        disabled={status === "uploading"}
                        onClick={() => removeFile(index)}
                        className="text-xl text-[#78847B] transition hover:text-red-500 disabled:opacity-40"
                      >
                        ×
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>


          {message && (

            <div
              className={`mt-5 rounded-lg p-3 text-sm ${
                status === "success"
                  ? "bg-[#EDF3ED] text-[#315C49]"
                  : status === "error"
                  ? "bg-red-50 text-red-700"
                  : "bg-[#EDF1F5] text-[#42617A]"
              }`}
            >
              {status === "uploading" && "⏳ "}
              {status === "success" && "✓ "}
              {status === "error" && "⚠ "}

              {message}
            </div>

          )}
          
          {websiteUrl && (
            <div className="mt-5 rounded-xl border border-[#D5E3D6] bg-[#F1F6F0] p-4">
            
              <p className="mb-3 text-sm font-semibold text-[#315C49]">
                🚀 Your website is live!
              </p>
                    
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-sm text-[#47745A] underline"
              >
                {websiteUrl}
              </a>
                    
              <button
                type="button"
                onClick={copyUrl}
                className="mt-4 w-full rounded-md border border-[#C9D9CA] bg-white py-2.5 text-sm font-semibold text-[#315C49] transition hover:bg-[#EDF3ED]"
              >
                Copy Website URL
              </button>      
            </div>
          )}

          <button
            type="button"
            onClick={uploadFiles}
            disabled={files.length === 0 || status === "uploading"}
            className="mt-6 w-full rounded-md bg-[#315C49] py-3.5 text-sm font-semibold text-white transition hover:bg-[#254936] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status === "uploading"? "Uploading...": "↑  Upload Website"}
          </button>

          <p className="mt-4 text-center text-xs text-[#78847B]">
            🔒 Your website files are securely stored in Amazon S3
          </p>

        </section>

        <section id="about" className="mt-10 border-t border-[#E1E4DC] pt-8">
          <h3 className="text-xl font-semibold">
            About SiteDrop
          </h3>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#667269]">
                SiteDrop is a static website deployment platform
                that lets you upload your website files and make your
                site accessible through a public URL. Built using AWS
                S3 and CloudFront.
          </p>
        </section>

        <footer className="mt-10 border-t border-[#E1E4DC] py-6 text-center text-xs text-[#78847B]">
          <span>Powered by AWS ☁️</span>
        </footer>

      </main>
    </div>
  );
}

export default App;