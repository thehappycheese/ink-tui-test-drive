import { spawn } from 'child_process';

export function select_directory(title = 'Select a directory'):Promise<string|null> {
    return new Promise((resolve, reject) => {
        const zenity = spawn('zenity', [
            '--file-selection',
            '--directory',
            '--title', title
        ]);

        let output = '';

        zenity.stdout.on('data', (data) => {
            console.log(typeof data)
            output += data.toString();
        });

        zenity.on('close', (code) => {
            if (code === 0) {
                resolve(output.trim());
            } else if (code === 1) {
                resolve(null); // User cancelled
            } else {
                reject(new Error(`Zenity exited with code ${code}`));
            }
        });
    });
}