#!/bin/sh
# ssh kaller dette for å hente SFTP-passordet fra macOS Nøkkelring.
exec security find-generic-password -s eskildsen-sftp -a "$ESKILDSEN_SFTP_USER" -w
