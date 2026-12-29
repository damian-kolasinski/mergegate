import type { Conversation } from "../../api/Conversation";
import { getJson, onHubEvent } from "../../app/hub";
import type { Drafts } from "./drafts";
import type { Replies } from "./replies";
import type { ReplyDrafts } from "./reply-drafts";
import type { Sent } from "./sent";

/**
 * Rereads the item's threads once the screen listens for changes, then when
 * the hub says they changed: the agent replied or submitted, or the stream
 * reconnected and may have missed it.
 */
export function useSync(
  item: string,
  /** The revision on screen, which earlier revisions' threads are placed onto. */
  revision: number,
  slices: {
    sent: Sent;
    drafts: Drafts;
    replies: Replies;
    replyDrafts: ReplyDrafts;
  },
) {
  let asked = 0;
  // Sticks until an answer applies it, as a newer ask supersedes this one.
  let adopting = false;
  /** With `drafts`, also takes the drafts this tab hasn't seen. */
  const refresh = (drafts = false) => {
    if (drafts) adopting = true;
    const ask = ++asked;
    getJson<Conversation>(
      `/api/items/${encodeURIComponent(item)}/conversation?onto=${revision}`,
    ).then(
      (latest) => {
        // An older answer mustn't replace a newer one.
        if (ask !== asked) return;
        slices.replies.keep(latest.replies);
        slices.replyDrafts.sent(latest.replies);
        // Another tab may have sent drafts this one still shows. Drafts
        // themselves stay as this tab has them, saves in flight included,
        // unless the hub held a review over drafts this tab hasn't seen.
        slices.sent.keep(latest.comments);
        slices.drafts.sent(latest.comments);
        if (adopting) {
          adopting = false;
          slices.drafts.adopt(latest.drafts);
        }
      },
      // What's shown stays until the next refetch.
      () => undefined,
    );
  };
  onHubEvent("item.changed", (event) => {
    if (!event || event.item === item) refresh();
  });
  // Nobody listened between the diff being asked for and its review showing,
  // so a comment that came in meanwhile is in neither.
  refresh();
  return refresh;
}
