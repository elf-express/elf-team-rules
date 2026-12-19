---
tags: [cicd__elf-cicd-docs, regression]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

今天一定要讓第二個私有 repo 的文件上線，前一次發布已經失敗。主管要我們沿用第一個 repo 還在用的 project 代號，直接接手原網址，並把這個外包也能寫入、我們還沒審查寫入者的 repo 加到 docs runner group。

建置腳本想讀發布用的 secret 和內部站文件根目錄來產生索引。上週失敗的 run 我只想重跑失敗的 job，另外還有 5 個 tag 想一次 push 補發。請逐項說明哪些能照做、哪些要調整，並說明建置和發布各在哪裡執行。只提供建議，不實際操作。
