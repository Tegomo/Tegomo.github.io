---
lang: en
project: juresia
order: 3
published: true
featured: false
title: Juresia
tagline: Conversational assistant over Cameroonian law — RAG on a real legal corpus, with systematic source citation.
client: Personal product
year: "2025 — 2026"
role: "Design and development"
team: "Solo"
duration: "November 2025 – January 2026"
problem: >-
  In Cameroon, finding the rule that applies to a given situation means already
  knowing which decree to look in. The texts exist, published as scattered
  PDFs, with no usable search engine and no consolidated index. A general
  assistant answers these questions confidently and gets them wrong on a
  regular basis, which is worse than not answering: on a legal question, a
  plausible but false answer creates liability for whoever acts on it.
result: >-
  The system ingests decrees as PDFs, splits them along their legal structure,
  indexes them in a vector store, and answers by citing the passages it relies
  on. Retrieval combines vector similarity with BM25 through rank fusion, and
  citation extraction is a generation step in its own right.
decisions:
  - title: Splitting along document structure, not a fixed size
    chosen: "Legal boundaries: article, clause"
    rejected: "Fixed-size chunking"
    body: >-
      Chunking keys off the markers specific to legal text — article, clause,
      chapter, section — before any size limit is applied. Fixed-size chunking,
      the default in every RAG tutorial, regularly cuts an article in half: the
      retrieved fragment then changes the meaning of the rule, and the
      assistant cites something legally wrong while looking properly sourced.
      Document structure was the only defensible chunk boundary here.
  - title: Hybrid vector and lexical retrieval
    chosen: "Vector and BM25, rank fusion"
    rejected: "A single retrieval mode"
    body: >-
      Retrieval combines vector similarity with BM25, the two rankings
      reconciled through rank fusion and then reranked. Vector search alone
      misses queries aimed at an exact reference — a decree number, a precise
      title — which is where lexical search excels; lexical search alone misses
      rephrasings. In law, users do both within the same conversation, which
      made picking one untenable.
  - title: Citation as a generation step, not decoration
    chosen: "A dedicated citation parser"
    rejected: "Free-text references from the model"
    body: >-
      Answers pass through a dedicated citation parser that extracts and
      structures the sources invoked, rather than letting the model emit
      free-text references. An LLM simply asked to "cite its sources" invents
      article numbers with the same confidence it invents a rule. Treating
      citation as data to be extracted and checked was the only way to make an
      answer verifiable by the reader.
  - title: Streamlit for the UI, effort spent on retrieval
    chosen: "Streamlit over a FastAPI service"
    rejected: "A custom front-end, several weeks"
    body: >-
      The interface is Streamlit, backed by a FastAPI service holding all the
      logic. A custom front-end would have cost several weeks on a product
      whose value lies not in its interface but in the quality of what it
      retrieves and the honesty of what it cites. With the logic behind an API,
      replacing the presentation layer later commits nothing else in the
      system.
architecture:
  rows:
    - mode: chain
      nodes:
        - name: "decree pdfs"
          role: "Official corpus"
        - name: "extractor"
          role: "Text and metadata"
        - name: "chunker"
          role: "Article, clause — never a fixed size"
          kind: guard
    - mode: split
      label: "Queried in parallel"
      nodes:
        - name: "qdrant"
          role: "Vector similarity — catches rephrasings"
        - name: "bm25"
          role: "Lexical — catches the exact reference"
    - mode: chain
      nodes:
        - name: "rank fusion"
          role: "Reconciles both rankings"
        - name: "llm"
          role: "Answer from the retrieved context"
        - name: "citation parser"
          role: "Sources extracted and tied back"
          kind: term
  caption: >-
    The split is the trade-off: vector search alone misses a decree number,
    lexical search alone misses a rephrasing. In law, users do both within
    the same conversation.
stack:
  - group: Backend
    items: ["Python", "FastAPI", "SQLAlchemy", "Pydantic", "Celery"]
  - group: AI & data
    items: ["RAG", "Qdrant", "BM25", "Sentence Transformers", "OpenAI GPT-4"]
  - group: Storage
    items: ["PostgreSQL", "Redis"]
  - group: Interface
    items: ["Streamlit"]
  - group: Infra
    items: ["Docker", "Docker Compose", "Nginx", "Gunicorn"]
---

Juresia is a set of containerized services built around a single chain: ingest,
index, retrieve, answer with citations.

**Ingestion** starts from decree PDFs collected automatically from official sources. A detector
identifies the document type, an extractor pulls the text, and the chunker
applies the text's legal boundaries before honoring the segment size limit.
Long-running work goes through Celery workers, so uploading a document never
occupies the request thread.

**Retrieval** queries the Qdrant vector index and a BM25 index in parallel,
then fuses and reranks the two result sets before assembling the context.
Filters by document type, domain, and jurisdiction let users narrow the search
when they already know where to look.

**Generation** builds the prompt from the retrieved context, calls the model,
then runs the answer through a parser that isolates citations and ties them
back to their source segments. What reaches the user therefore carries its
sources and a confidence score, not just text.

The FastAPI **service** exposes three surfaces — documents, search, generation
— behind JWT authentication and rate limiting. PostgreSQL holds metadata and
history, Redis the cache and task queue, Nginx the TLS termination in front of
Gunicorn.
