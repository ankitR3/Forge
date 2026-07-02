import fs from 'fs';
import path from 'path';
import Docker from 'dockerode';

const docker = new Docker();

export async function runCode(
    executionId: string,
    code: string,
    language: string
): Promise<{ output: string; error: string | null }> {
    const tempDir = `/tmp/${executionId}`;
    fs.mkdirSync(tempDir, {
        recursive: true
    });

    const configs: Record<string, { image: string; file: string; cmd: string[] }> = {
        PYTHON: {
            image: 'python:3.11-slim',
            file: 'solution.py',
            cmd: ['python', '/code/solution.py']
        },
        JAVASCRIPT: {
            image: 'node:18-slim',
            file: 'solution.js',
            cmd: ['node', '/code/solution.js']
        },
        TYPESCRIPT: {
            image: 'node:18-slim',
            file: 'solution.ts',
            cmd: ['npx', 'ts-node', '/code/solution.ts']
        },
        JAVA: {
            image: 'openjdk:17-slim',
            file: 'Main.java',
            cmd: ['sh', '-c', 'cd /code && javac Main.java && java Main']
        },
        RUST: {
            image: 'rust:slim',
            file: 'main.rs',
            cmd: ['sh', '-c', 'cd /code && rustc main.rs && ./main']
        }
    };

    const config = configs[language];
    if (!config) {
        throw new Error(`Unsupported language: ${language}`);
    }

    fs.writeFileSync(path.join(tempDir, config.file), code);

    let container;
    let output = '';
    let error = null;

    try {
        container = await docker.createContainer({
            Image: config.image,
            Cmd: config.cmd,
            HostConfig: {
                Binds: [`${tempDir}:/code`],
            },
            AttachStdout: true,
            AttachStderr: true,
        });

        await container.start();

        const stream = await container.logs({
            follow: true,
            stdout: true,
            stderr: true
        });

        output = stream.toString();

        await container.wait();

    } catch (err) {
        error = err instanceof Error ? err.message : 'execution failed';
    } finally {
        if (container) await container.remove().catch(() => {});
        fs.rmSync(tempDir, { recursive: true, force: true });
    }
    
    return { output, error };
}
