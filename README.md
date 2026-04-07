# 📊 Toronto Rent-Scope

"Visualizing Toronto's rental landscape with real-time open data."

Toronto Rent-Scope is a real-time heatmap service that visualizes average rent prices across Toronto's neighborhoods using the City of Toronto's Open Data API. It empowers residents to make data-driven decisions when looking for their next home based on their budget.

## 📌 Project Overview

Development Period: 2026.04.07 ~ 2026.04.21 (2 Weeks)

Core Objectives:

1. Integration of Real-time APIs from the Toronto Open Data Portal.
1. Custom boundary rendering using GeoJSON for Toronto’s 140+ neighborhoods.
1. Implementation of a dynamic Heatmap algorithm based on live rental data.

Tech Stack: React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet.

## 🎯 Problem & Solution

The Problem
While rent prices in Toronto vary significantly by area, most real estate platforms do not provide a "bird's-eye view" of price trends. It is difficult for users to interpret raw public data to find affordable neighborhoods that fit their specific budget.

The Solution
Live Data Pipeline: Fetches the latest statistics directly from the Neighbourhood Profiles API to ensure up-to-date information.

Visual Insight: Implements a color-coded heatmap (e.g., Deep Red for high rent, Light Blue for affordable) to provide immediate geographic context.

Interactive Intelligence: Users can click on specific neighborhoods to view detailed demographics and year-over-year rent inflation rates.

## 🛠 Technical Challenges

Large-scale Data Parsing: Developed a robust logic to extract and normalize the Average Rent field from thousands of lines of raw API responses.

Geospatial Optimization: Optimized the rendering of 140+ complex polygons (GeoJSON) to ensure a smooth 60FPS experience on mobile devices.

Asynchronous State Management: Implemented comprehensive loading and error handling to maintain a seamless UX during data fetching.

## 🚀 Roadmap (MVP)

[ ] Live Data Integration: Connect to City of Toronto API and parse rental statistics.
[ ] Geospatial Mapping: Render Toronto neighborhood boundaries using GeoJSON.
[ ] Dynamic Heatmap: Create an algorithm to auto-assign colors based on rent brackets.
[ ] Details Panel: Display detailed neighborhood stats upon user interaction.
[ ] PWA Support: Enable "Add to Home Screen" for a native-like mobile experience.

## 📊 Data Source

Toronto Open Data - [Neighbourhood Profiles](https://open.toronto.ca/dataset/neighbourhood-profiles/)
Toronto Open Data - [Neighbourhood Boundaries (GeoJSON)](https://open.toronto.ca/dataset/neighbourhoods/)
