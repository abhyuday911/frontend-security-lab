"use client";
/**
 * The same text rendered two ways.
 *
 * BROKEN: dangerouslySetInnerHTML turns the text into real HTML. An <img> with a broken src
 *         fires its onerror handler, which is attacker code running inside our page.
 * FIXED:  {comment} puts the text in as TEXT. React escapes <, > and quotes, so nothing runs.
 */
import { useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

// The attack: looks like a comment, but carries a script in an event handler.
// It proves it ran by adding a red banner to the page, showing which cookies it can steal.
// (It adds its own element instead of editing one React drew: React would undo that edit.)
const PAYLOAD = `Nice token! <img src="x" onerror="if(!document.querySelector('.hacked-banner')){var d=document.createElement('div');d.className='hacked-banner';d.textContent='💀 Attacker code ran! Cookies it can read: '+(document.cookie||'(none it can see)');document.body.appendChild(d)}">`;

export function XssDemo() {
  const [comment, setComment] = useState(PAYLOAD);

  return (
    <>
      <label className="muted" htmlFor="comment">
        A comment typed by some user (try your own HTML):
      </label>
      <textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} />

      <SideBySide
        broken={
          <>
            <pre>{`<div dangerouslySetInnerHTML={{ __html: comment }} />`}</pre>
            <div className="output" dangerouslySetInnerHTML={{ __html: comment }} />
            <p className="muted">If the attack runs, a red banner appears at the bottom of the page.</p>
          </>
        }
        fixed={
          <>
            <pre>{`<div>{comment}</div>`}</pre>
            <div className="output">{comment}</div>
            <p className="safe">Shown as plain text. Nothing ran.</p>
          </>
        }
      />
    </>
  );
}
