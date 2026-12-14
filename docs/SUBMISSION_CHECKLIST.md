# Final Submission Checklist

### Repository
- [x] `README.md`, `AGENTS.md`, `AI_NOTES.md`, `.env.example`, `.gitignore`, `requirements.txt` present
- [ ] Initialize Git repository (`git init`) and verify `.env` and `daily-brew.sqlite` are ignored
- [ ] Export/copy any external AI session logs into `ai-logs/`

### Part B
- [x] `baseline.py`, `llm.py`, `retrieval.py`, `brewbuddy.py`, `compare.py`, `test_brewbuddy.py` implemented
- [x] `brewbuddy.py` run on 15 questions (`results_mine.json`) and 12/12 unit tests passing
- [ ] Run `python compare.py --run` to generate `results_baseline.json` and `results_table.md`
- [ ] Complete manual grading in `eval/manual_grades.json` and run `python compare.py --report`

### Part C
- [x] `orders.csv` (1,000 rows), `tickets.csv` (60 rows), and `daily-brew.sqlite` generated
- [x] `/support`, `/api/orders`, `/api/tickets`, `/api/flags` implemented and 7/7 unit tests passing
- [ ] Manually verify `/support` in browser

### Part A
- [x] `/products/classic-cold-brew` and `/products/hazelnut-cold-brew` implemented with `offer.json` and 2/2 unit tests passing
- [ ] Manually verify `375px` mobile layout in browser DevTools

### Submission
- [ ] Push to GitHub and verify repository access
- [ ] Record 5-minute demonstration video using `docs/VIDEO_CHECKLIST.md`
