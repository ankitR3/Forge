export enum MessageType {
    SUBSCRIBE = 'SUBSCRIBE',
    UNSUBSCRIBE = 'UNSUBSCRIBE',
    EXECUTION_RESULT = 'EXECUTION_RESULT'
}

export interface Subscribe {
    userId: string;
    executionId: string;
}

export interface ExecutionResult {
    executionId: string;
    status: string;
    output: string | null;
    error: string | null;
}

export type SocketType =
    | {
        type: MessageType.SUBSCRIBE;
        payload: Subscribe;
    }
    | {
        type: MessageType.UNSUBSCRIBE;
        executionId: string;
    }
    | {
        type: MessageType.EXECUTION_RESULT;
        payload: ExecutionResult;
    }