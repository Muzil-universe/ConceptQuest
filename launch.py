import os, webbrowser, threading, uvicorn

if __name__ == "__main__":
    print("ConceptQuest at http://127.0.0.1:8000  |  Press Ctrl+C to stop.")
    if not os.getenv("CQ_NO_BROWSER"):
        threading.Timer(1.5, webbrowser.open, args=["http://127.0.0.1:8000"]).start()
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000)
