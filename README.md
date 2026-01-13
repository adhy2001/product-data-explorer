# Product Data Explorer — Full-Stack Scraping Platform

A production-ready product exploration platform that scrapes **World of Books** in real-time. This project implements an event-driven architecture to handle long-running scraping tasks without blocking the user interface.

##  Architecture Overview

The system uses a **Producer-Consumer** pattern to handle scraping reliably.

1.  **Frontend (Next.js):** Displays data and allows users to trigger "Refresh" actions.
2.  **API (NestJS):** Receives requests and pushes jobs to a **Redis Queue**.
3.  **Worker (BullMQ):** Picks up jobs in the background and executes the **Crawlee** pipeline.
4.  **Database (PostgreSQL):** Stores relational data (Categories, Products, Reviews) with strict schemas.

mermaid
graph LR
    User[User / Frontend] -- HTTP Request  API[NestJS API]
    API -- Add Job --> Redis[(Redis Queue)]
    Redis -- Process Job --> Worker[Scraper Worker]
    Worker -- Scrape --> WOB[World of Books]
    Worker -- Upsert Data --> DB[(PostgreSQL)]
    API -- Read Data --> DB