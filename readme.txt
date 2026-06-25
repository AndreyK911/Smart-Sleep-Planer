# Smart Sleep Planner

A Flask-based web application for calculating optimal sleep schedules and setting preparation reminders based on 90-minute sleep cycles.

## Project Overview
This project was developed as a group assignment during a programming course. The core concept of the application was proposed by me. 

**My specific role and responsibilities in this project:**
* **Backend Development:** Handled the server-side logic and routing using Python and Flask.
* **Core Algorithm:** Designed and implemented the logic for calculating 90-minute sleep cycles to determine optimal bedtimes.
* **Database Management:** Structured and integrated the SQLite database using SQLAlchemy to store user preferences, tags, and reminder settings.

## Core Features
* Calculates optimal bedtimes based on a user's target wake-up time.
* Generates three staggered notifications (6 hours, 1 hour, and exactly at bedtime) to build healthy sleep habits.
* Allows users to set custom labels and specific repeat schedules for their routines.

## Tech Stack
* **Backend:** Python, Flask
* **Database:** SQLite, SQLAlchemy
* **Frontend:** HTML, CSS, Vanilla JavaScript

## Local Setup

1. Clone the repository and navigate to the project directory.
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows use: .venv\Scripts\activate
