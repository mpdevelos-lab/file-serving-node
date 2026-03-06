const http = require('http');
const fs = require('fs');
const path = require('path');
const mime = require('mime-types');
const formidable = require('formidable');

const uploadDir = path.join(__dirname, 'uploads');

// create uploads folder if it doesn't exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const allowedTypes = ['image/png', 'image/jpeg', 'application/pdf'];

const server = http.createServer((req, res) => {

    // HANDLE FILE UPLOAD
    if (req.url === '/upload' && req.method.toLowerCase() === 'post') {

        const form = new formidable.IncomingForm({
            uploadDir: uploadDir,
            keepExtensions: true
        });

        form.parse(req, (err, fields, files) => {

            if (err) {
                res.writeHead(500);
                res.end("Upload error");
                return;
            }

            const file = files.fileupload[0];

            if (!allowedTypes.includes(file.mimetype)) {

                fs.unlink(file.filepath, () => {});

                res.writeHead(400, { 'Content-Type': 'text/plain' });
                res.end("Invalid file type. Only PNG, JPG, and PDF allowed.");
                return;
            }

            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end("<h2>File uploaded successfully!</h2>");

        });

        return;
    }

    // FILE SERVING (your original code)
    let filePath = path.join(__dirname, 'public',
        req.url === '/' ? 'index.html' : req.url);

    fs.readFile(filePath, (err, content) => {

        if (err) {

            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - File Not Found</h1>', 'utf8');
            }
            else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }

        } else {

            res.writeHead(200, {
                'Content-Type': mime.lookup(filePath)
            });

            res.end(content, 'utf8');
        }

    });

});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () =>
    console.log(`Server running on port ${PORT}`)
);