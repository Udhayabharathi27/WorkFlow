import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { type Remark, type User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface RemarksListProps {
  remarks: (Remark & { user: User })[];
  onAddRemark: (content: string) => void;
}

export default function RemarksList({ remarks, onAddRemark }: RemarksListProps) {
  const [newRemark, setNewRemark] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRemark.trim()) {
      onAddRemark(newRemark);
      setNewRemark("");
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {remarks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No remarks yet. Add one below to start the conversation.
          </p>
        ) : (
          remarks.map((remark) => (
            <Card key={remark.id} className="p-4" data-testid={`remark-${remark.id}`}>
              <div className="flex gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="text-xs">
                    {remark.user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{remark.user.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(remark.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-foreground">{remark.content}</p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Textarea
          placeholder="Add a remark..."
          value={newRemark}
          onChange={(e) => setNewRemark(e.target.value)}
          className="min-h-24 resize-y"
          data-testid="input-new-remark"
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={!newRemark.trim()} data-testid="button-add-remark">
            Add Remark
          </Button>
        </div>
      </form>
    </div>
  );
}
