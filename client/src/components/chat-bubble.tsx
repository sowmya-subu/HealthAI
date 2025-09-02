interface ChatBubbleProps {
  type: 'coach' | 'user';
  message: string;
}

export default function ChatBubble({ type, message }: ChatBubbleProps) {
  if (type === 'coach') {
    return (
      <div className="flex items-start space-x-3 chat-bubble" data-testid="chat-bubble-coach">
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-primary-foreground">🌿</span>
        </div>
        <div className="bg-secondary p-4 rounded-2xl rounded-tl-lg max-w-sm">
          <p className="text-foreground">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-end chat-bubble" data-testid="chat-bubble-user">
      <div className="bg-primary text-primary-foreground p-4 rounded-2xl rounded-tr-lg max-w-sm">
        <p>{message}</p>
      </div>
    </div>
  );
}
