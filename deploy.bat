@echo off
title PriceDrop - Automated Deployment Assistant
cls
echo ========================================================
echo         PRICEDROP AUTOMATED DEPLOYMENT TOOL
echo ========================================================
echo.
echo Please choose where you would like to deploy your site:
echo.
echo  [1] Vercel (Recommended - 100%% Free, Instant 1-Click)
echo  [2] Cloudflare Pages (via Wrangler CLI)
echo  [3] Netlify (via Netlify CLI)
echo  [4] Start Local Production Server (localhost:3000)
echo  [5] Exit
echo.
set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" goto deploy_vercel
if "%choice%"=="2" goto deploy_cloudflare
if "%choice%"=="3" goto deploy_netlify
if "%choice%"=="4" goto start_local
if "%choice%"=="5" goto exit_app

echo Invalid choice. Please run deploy.bat again.
pause
exit /b

:deploy_vercel
cls
echo ========================================================
echo           Deploying PriceDrop to Vercel
echo ========================================================
echo.
echo Step 1/2: Compiling production build...
cmd /c npm run build
echo.
echo Step 2/2: Deploying to Vercel...
cmd /c npx vercel --prod
echo.
echo Deployment Complete!
pause
exit /b

:deploy_cloudflare
cls
echo ========================================================
echo        Deploying PriceDrop to Cloudflare Pages
echo ========================================================
echo.
echo Step 1/2: Building Next.js for Cloudflare Pages...
cmd /c npm run pages:build
echo.
echo Step 2/2: Uploading to Cloudflare Pages...
cmd /c npx wrangler pages deploy .vercel/output/static --project-name=pricedrop
echo.
echo Deployment Complete!
pause
exit /b

:deploy_netlify
cls
echo ========================================================
echo           Deploying PriceDrop to Netlify
echo ========================================================
echo.
echo Step 1/2: Compiling production build...
cmd /c npm run build
echo.
echo Step 2/2: Uploading to Netlify...
cmd /c npx netlify deploy --prod
echo.
echo Deployment Complete!
pause
exit /b

:start_local
cls
echo ========================================================
echo       Starting PriceDrop Local Production Server
echo ========================================================
echo.
cmd /c npm run build && cmd /c npm run start
pause
exit /b

:exit_app
exit /b
