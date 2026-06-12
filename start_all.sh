#!/bin/bash
echo "Starting Story Generator..."

# Trap CTRL+C to kill background processes
trap "trap - SIGTERM && kill -- -$$" SIGINT SIGTERM EXIT

# Start backend in the background
./start_backend.sh &
BACKEND_PID=$!

# Wait a second for backend to spin up
sleep 1

# Start frontend in the foreground
./start_frontend.sh
