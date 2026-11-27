content = open("C:/wamp64/www/offlo/src/workers/_worker_src.txt", "r", encoding="utf-8").read()
open("C:/wamp64/www/offlo/src/workers/fileUploader.worker.ts", "w", encoding="utf-8").write(content)
print("OK size=" + str(len(content)))
