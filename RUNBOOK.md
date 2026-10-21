# PSIR book: run procedure (v2, 21 Oct 2026, after the full audit)

Standing order (user, 20 Oct 2026): "the best PDF ever": all-inclusive, nothing left out, well audited, no hallucinations, no deviations, consistent and continuous, daily, weekly and monthly revision with exercises, never repetitive. Every unit is also stored in Google Drive.

Programme: core chapters three times a day (06:00, 13:30 and 21:00 IST) until 20 Nov 2026. After that come revision sheets, timed papers, audits, monthly tests and monthly current-affairs editions, following schedule.json (to Aug 2027).

Reply in chat in caveman style, 2–3 lines. Anything the user must read goes through SendUserMessage.

## 0. Start

- Run `sh /home/claude/book/preflight.sh`. It must print PREFLIGHT OK.
- If the book folder is missing:
  1. Find the newest "PSIR_state_backup" file in the Drive folder and restore cards.json, ledger.json, weak.json and state.json from it.
  2. Rebuild the scripts from the "PSIR_scripts_backup" file.
  3. Recover chapter text from the Drive Docs with read_file_content.
- If the user has reported missed recall items or card codes since the last run, run `python3 revise.py weak <ids>`.
- Run `python3 state.py next`. It gives this run's edition and its missing steps.
  - It finishes a crashed edition before starting a new one.
  - Runs may be ahead of the schedule dates. Never skip a row.

## 1. Write (if step "written" is missing)

### kind = ch

Write chapters/NN.md, written to a temp file and then renamed. Use the structure of chapters 01–03:

1. **Kicker and h1.**
2. **At a glance** in a `div class="glance"`.
3. **Full explanation** at textbook depth. It must cover:
   - every syllabus.json subtopic mapped to the chapter;
   - every beyond.json thinker mapped to it.
4. **Tables** of thinkers, works and years.
5. **"## Previous year questions, 2008–2026".** Both papers now have 2008–2012 items (Paper II mapped to chapters by its "ch" field; 2008 is a compiled transcription, say so in the note).
   - Include every PYQ that audit.py expects.
   - Copy the wording exactly from data/pyq.json (or pyq_2008_2012.json).
   - Add the standard note on Q1/Q5 phrases and on wording checked against scans.
6. **Related questions elsewhere**, each with its chapter number.
7. **Pattern** paragraph.
8. **Two model answers** in `div class="model"`. Head each one `**Q. <exact bank text>** (year, marks, about N words)`. Mix lengths across chapters: 150, 200 and 250 words.
9. **Answer frames**, five or more, in `div class="frame"`.
10. **Today's task** in `div class="task"`, with two timed PYQs. Write each ref as `2023 Q1(a)`, with the exact wording.
11. **Check yourself**: five questions.
12. **"## Daily revision".**
    - Use the drill heading exactly as `python3 revise.py drill <ed>` names it: "### Today's drill (type N of 7: Name)".
    - Then "### Recall from earlier chapters". Test EVERY card that `python3 revise.py due <ed>` lists, in the format it gives, with 2–4 cards per item and fresh wording.
    - Write blanks as `\_`. End each item with `<span class="card">ids</span>`.
13. **"## Notes and sources"** inside `<div class="sources" markdown="1">`, with numbered footnotes. A note paragraph that contains a footnote must be a div with markdown="1".

**Rules for chapter content**

- PYQs used as task or model must never have been used before in that role. revise.py enforces this.
- Verify names, works, years and quotes with web sources.
- Never invent a quote.
- Mark anything unchecked with `<span class="unverified">†</span>`.
- Every "asked in" claim must match the table.

**Answers and cards**

- Write NN.answers.md containing:
  - the Check yourself answers;
  - pointers for today's task;
  - "### Model answers for today's task", with full models of both task PYQs (150 words for 10 marks, 200 for 15, 250 for 20);
  - "### Recall from earlier chapters (answers)" with a score line.
- Add 15 cards to cards.json: NN-01..NN-10 for facts, NN-11..NN-15 for arguments ("Argument: …"). Give each card "added_ed": <this ed>.

### Other kinds

- **rev:** the week's chapters. 15 recall questions with answers that between them test every due card (grids allowed, card ids tagged). Also a 90-minute half-paper with answer pointers.
- **mt:** every due card as about 40 bundled items, four unused PYQ 10-markers, one diagram task, an answer key with score bands, and a request for missed card codes.
- **mock / fm:** a full UPSC paper (8 questions; Q1 and Q5 compulsory; attempt 5; 250 marks) plus a marking guide. No repeats.
- **rv:** one condensed page per chapter named, 10 rapid-fire questions with answers that test the due cards, and one PYQ to write.
- **audit:** run audit.py on every chapter and the membership check. Fix any gap in the same run. Say "0 gaps" only if that is true.
- **ca:** past month's PSIR current affairs from web search. Tag each item to its syllabus line and chapter, give five probable questions, and cite every item.

Then run `python3 state.py set <ed> written`.

## 2. Check

- **kind = ch:** `python3 audit.py NN` must print RESULT: PASS. Tick the listed subtopics by hand.
- **Every kind:** `python3 revise.py check <ed>` must print RESULT: PASS. Fix and re-run until it does.
- Then run `state.py set <ed> audited` (ch only) and `state.py set <ed> checked`.

## 3. Build and send

1. Run `python3 build.py <ed>` with a 600000 ms timeout (in the background if needed). It writes the PDF atomically. Then run `state.py set <ed> built`.
2. Render 2–3 new pages to PNG in the scratchpad and look at them. Fix any layout issue once.
3. Run `python3 revise.py log <ed>`, then `state.py set <ed> logged`.
4. SendUserFile the full PDF (display attach, status proactive) with a one-line caption. Then run `state.py set <ed> sent`.

## 4. Drive (delegate to one background general-purpose agent)

Give the agent these instructions:

1. Run `python3 drive_html.py <ed>`.
2. Read the whole HTML and upload it unchanged with create_file:
   - title = the TITLE line it prints;
   - parentId 1Kli4HTowMvL7f0AJwxful2oq0zFiB4uf;
   - contentMimeType text/html.
3. Read it back with read_file_content and save the raw result to the scratchpad.
4. `verify_drive.py <html> <saved>` must give differences=0. Re-upload once if not.
5. Run `state.py set <ed> uploaded doc=<id>`, then `state.py set <ed> verified`.
6. Append one line to the Doc "00 · Index and audit log" (1opCzS-1nSTPG6iF-IltppsuXd21auKjN8Fgo-1uRqFY) using update_doc insertText at endOfSegmentLocation. The line gives: unit, date, PYQ count, thinkers n/n, subtopics n/n, cards added, cards reviewed, drill type, check result, read-back result. Then run `state.py set <ed> indexed`.
7. On Sunday rev runs, also upload a backup: a text file "PSIR_state_backup <date>" holding cards.json, ledger.json, weak.json and state.json as one JSON object (disableConversionToGoogleType true, text/plain). Then trash the previous backup.

On Sunday 21:00 rows, when a section (1A/1B/2A/2B) finishes, and after an audit, add one progress line to the hub doc: Claude Docs project 7ddc3e82-ad17-4b99-8a95-2fda06dcaedf, main body node 2848cf81-bfd9.

## 5. Schedule (always; even if a step above failed)

- The next run is send_later at the next row's send_later_at. If that time has passed, use max(that time, now + 5 min).
  - Message: "PSIR BOOK RUN: follow /home/claude/book/RUNBOOK.md (v2). If the file is missing, restore per its section 0 from Drive folder 1Kli4HTowMvL7f0AJwxful2oq0zFiB4uf."
- Also schedule a watchdog with send_later at the next row's slot + 90 min. Message: "PSIR WATCHDOG for ed <N+1>: run python3 /home/claude/book/state.py next. If ed <N+1> or earlier has missing steps, run the PSIR BOOK RUN procedure now; otherwise reply one line: ok."
- Run `state.py set <ed> scheduled`.
- After the last row, say the programme is complete.
