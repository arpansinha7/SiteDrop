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

      const response = await fetch(`${import.meta.env.VITE_API_URL}/upload`, {
            method: 'POST',
            body: formData
      });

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
    <div className="min-h-screen w-full bg-slate-950 text-slate-100">


      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-xl font-bold">
              S
            </div>

            <h1 className="text-xl font-bold tracking-tight">
              SiteDrop
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-green-400"></span>
            AWS Deployment Portal
          </div>

        </div>
      </header>


      <main className="mx-auto max-w-3xl px-5 py-16">


        <section className="mb-10 text-center">

          <p className="mb-4 text-xs font-bold tracking-[0.25em] text-sky-400">
            STATIC WEBSITE DEPLOYMENT
          </p>

          <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Your website.
            <br />

            <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              One upload away.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-slate-400 sm:text-base">
            Upload your HTML, CSS and JavaScript files.
            Let SiteDrop handle the deployment to the cloud.
          </p>

        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl sm:p-8">

          <div className="mb-6 flex items-center justify-between">

            <div>
              <h3 className="text-xl font-semibold">
                Upload your website
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Select files or upload an entire folder.
              </p>
            </div>

            <span className="text-3xl text-sky-400">☁</span>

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
            className={`rounded-xl border-2 border-dashed px-5 py-12 text-center transition ${
              dragging ? "border-sky-400 bg-sky-400/10" : "border-slate-600 bg-slate-800/40 hover:border-sky-500"
            }`}
          >

            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-sky-400/10 text-3xl text-sky-400">
              ↑
            </div>

            <h4 className="font-semibold">
              Drag and drop your files here
            </h4>

            <p className="mt-2 text-sm text-slate-400">
              or choose files from your computer
            </p>


            <div className="mt-6 flex flex-wrap justify-center gap-3">

              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="rounded-lg border border-slate-600 bg-slate-800 px-5 py-2.5 text-sm font-medium hover:border-sky-400"
              >
                Select Files
              </button>

              <button
                type="button"
                onClick={() => folderRef.current.click()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500"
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

            <p className="mt-6 text-xs text-slate-500">
              Supported formats: HTML, CSS and JS
            </p>

          </div>


          <div className="mt-8">

            <div className="mb-4 flex items-center justify-between">

              <h4 className="text-sm font-semibold">
                Selected files
              </h4>

              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
                {files.length} files
              </span>

            </div>

            {files.length === 0 ? (

              <div className="rounded-xl border border-slate-800 py-9 text-center">

                <p className="text-3xl">📁</p>

                <p className="mt-3 text-sm text-slate-300">
                  No files selected yet
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Your selected files will appear here.
                </p>

              </div>

            ) : (

              <div className="max-h-64 space-y-2 overflow-y-auto">

                {files.map((file, index) => (

                  <div
                    key={`${file.webkitRelativePath || file.name}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-800/70 p-3"
                  >

                    <div className="flex min-w-0 items-center gap-3">

                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-700 text-lg">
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

                        <p className="break-all text-xs text-slate-500">
                          {file.webkitRelativePath || file.name}
                        </p>

                      </div>

                    </div>

                    <div className="flex shrink-0 items-center gap-3">

                      <span className="text-xs text-slate-400">
                        {formatSize(file.size)}
                      </span>

                      <button
                        type="button"
                        disabled={status === "uploading"}
                        onClick={() => removeFile(index)}
                        className="text-xl text-slate-500 hover:text-red-400 disabled:opacity-40"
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
                  ? "bg-green-500/10 text-green-400"
                  : status === "error"
                  ? "bg-red-500/10 text-red-400"
                  : "bg-sky-500/10 text-sky-300"
              }`}
            >
              {status === "uploading" && "⏳ "}
              {status === "success" && "✓ "}
              {status === "error" && "⚠ "}

              {message}
            </div>

          )}
          
          {websiteUrl && (
            <div className="mt-5 rounded-xl border border-green-500/20 bg-green-500/5 p-4">
            
              <p className="mb-3 text-sm font-semibold text-green-400">
                🚀 Your website is live!
              </p>
                    
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-sm text-sky-400 underline"
              >
                {websiteUrl}
              </a>
                    
              <button
                type="button"
                onClick={copyUrl}
                className="mt-4 w-full rounded-lg border border-green-500/30 bg-green-500/10 py-2.5 text-sm font-semibold text-green-400"
              >
                Copy Website URL
              </button>      
            </div>
          )}

          <button
            type="button"
            onClick={uploadFiles}
            disabled={files.length === 0 || status === "uploading"}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-4 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            {status === "uploading"? "Uploading...": "↑  Upload Website"}
          </button>

          <p className="mt-4 text-center text-xs text-slate-500">
            🔒 Your files are sent securely to your deployment backend.
          </p>

        </section>

        <footer className="mt-8 flex justify-center text-xs text-slate-500">
          <span>Powered by AWS ☁️</span>
        </footer>

      </main>
    </div>
  );
}

export default App;