#!/bin/bash
echo "Attemping to fix node_modules permissions..."
rm -rf node_modules
if [ $? -eq 0 ]; then
    echo "node_modules removed successfully."
    echo "Running npm ci..."
    npm ci
else
    echo "Failed to remove node_modules directly."
    echo "Trying with sudo..."
    sudo rm -rf node_modules
    if [ $? -eq 0 ]; then
        echo "node_modules removed with sudo."
        echo "Running npm ci..."
        npm ci
    else
        echo "Could not remove node_modules. Please check for open files or locked processes."
    fi
fi
